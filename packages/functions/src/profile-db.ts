import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { Resource } from "sst";
import { readProfile, type Profile, type Section } from "@jobnai/core/profile";

// Each profile section is one item: pk "USER#<id>", sk "PROFILE#<section>".

const db = DynamoDBDocumentClient.from(new DynamoDBClient());
const TableName = Resource.Database.name;
const userKey = (userId: string) => `USER#${userId}`;

/** The whole profile, in one query. */
export async function getProfile(userId: string) {
  const { Items = [] } = await db.send(
    new QueryCommand({
      TableName,
      KeyConditionExpression: "pk = :pk AND begins_with(sk, :sk)",
      ExpressionAttributeValues: { ":pk": userKey(userId), ":sk": "PROFILE#" },
    }),
  );
  return readProfile(Items);
}

/** Replaces one section. Pass data that its schema has already checked. */
export async function saveSection<S extends Section>(userId: string, section: S, data: Profile[S]) {
  await db.send(
    new PutCommand({
      TableName,
      Item: {
        ...data,
        pk: userKey(userId),
        sk: `PROFILE#${section}`,
        updatedAt: new Date().toISOString(),
      },
    }),
  );
}
