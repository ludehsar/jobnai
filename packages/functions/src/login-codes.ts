import { randomInt, randomUUID } from "node:crypto";
import { ConditionalCheckFailedException, DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  PutCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { Resource } from "sst";
import { CODE_SECONDS } from "@jobnai/core/auth";

const MAX_GUESSES = 5; // per code
const MAX_CODES = 5; // per email address, per hour

const db = DynamoDBDocumentClient.from(new DynamoDBClient());
const TableName = Resource.LoginCodes.name;
const now = () => Math.floor(Date.now() / 1000);

/** Resolves to undefined if the update's condition isn't met. */
async function unlessRefused<T>(request: Promise<T>) {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ConditionalCheckFailedException) return undefined;
    throw error;
  }
}

/** Creates a code for this email, or returns undefined if it has had too many. */
export async function createCode(email: string) {
  const hour = Math.floor(now() / 3600);
  const allowed = await unlessRefused(
    db.send(
      new UpdateCommand({
        TableName,
        Key: { id: `sent#${email}#${hour}` },
        UpdateExpression: "ADD #count :one SET expireAt = :end",
        ConditionExpression: "attribute_not_exists(#count) OR #count < :max",
        ExpressionAttributeNames: { "#count": "count" },
        ExpressionAttributeValues: { ":one": 1, ":max": MAX_CODES, ":end": (hour + 1) * 3600 },
      }),
    ),
  );
  if (!allowed) return undefined;

  // The challenge ties the code to the browser that asked for it
  const challenge = randomUUID();
  const code = randomInt(1_000_000).toString().padStart(6, "0");
  await db.send(
    new PutCommand({
      TableName,
      Item: { id: `code#${challenge}`, email, code, guesses: 0, expireAt: now() + CODE_SECONDS },
    }),
  );
  return { challenge, code };
}

/**
 * Checks a guess. Each guess is counted in the database before it is compared,
 * so guessing in parallel doesn't get around the limit.
 */
export async function checkCode(
  challenge: string,
  guess: string,
): Promise<{ email: string } | { error: "wrong_code" | "expired" }> {
  const Key = { id: `code#${challenge}` };
  const counted = await unlessRefused(
    db.send(
      new UpdateCommand({
        TableName,
        Key,
        UpdateExpression: "ADD guesses :one",
        // Expired items can stay in the table for days, so check the time too
        ConditionExpression: "guesses < :max AND expireAt > :now",
        ExpressionAttributeValues: { ":one": 1, ":max": MAX_GUESSES, ":now": now() },
        ReturnValues: "ALL_NEW",
      }),
    ),
  );
  const item = counted?.Attributes;
  if (!item) return { error: "expired" };
  if (item.code !== guess) {
    return { error: item.guesses < MAX_GUESSES ? "wrong_code" : "expired" };
  }

  // Each code works once, even if it is sent twice at the same moment
  const used = await unlessRefused(
    db.send(new DeleteCommand({ TableName, Key, ConditionExpression: "attribute_exists(id)" })),
  );
  return used ? { email: item.email } : { error: "expired" };
}
