import { Resource } from "sst";
import type { APIGatewayProxyEventV2, APIGatewayProxyHandlerV2 } from "aws-lambda";
import { createClient } from "@openauthjs/openauth/client";
import { subjects } from "@jobnai/core/auth";
import { isSection, profileForms } from "@jobnai/core/profile";
import { getProfile, saveSection } from "./profile-db";

const client = createClient({ clientID: "api", issuer: Resource.MyAuth.url });

const reply = (statusCode: number, body: unknown) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const signedOut = reply(401, { error: "signed_out" });

/** Whose request this is, from its access token, or undefined. */
async function userOf(event: APIGatewayProxyEventV2) {
  const token = event.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return undefined;
  const verified = await client.verify(subjects, token);
  // Only tokens given to the web app may use this API
  return verified.err || verified.aud !== "web" ? undefined : verified.subject.properties.id;
}

/** GET /profile: the signed-in person's whole profile. */
export const get: APIGatewayProxyHandlerV2 = async (event) => {
  const userId = await userOf(event);
  if (!userId) return signedOut;
  return reply(200, await getProfile(userId));
};

/** PUT /profile/{section}: replaces one section, after checking it. */
export const save: APIGatewayProxyHandlerV2 = async (event) => {
  const userId = await userOf(event);
  if (!userId) return signedOut;

  const section = event.pathParameters?.section;
  if (!isSection(section)) return reply(404, { error: "There’s no such part of a profile." });

  const body = event.isBase64Encoded ? Buffer.from(event.body ?? "", "base64").toString() : event.body;
  let input: unknown;
  try {
    input = JSON.parse(body ?? "");
  } catch {
    return reply(400, { error: "We couldn’t read what was sent. Reload the page and try again." });
  }

  const form = profileForms[section].safeParse(input);
  if (!form.success) return reply(400, { error: form.error.issues[0].message });

  await saveSection(userId, section, form.data);
  return reply(200, {});
};
