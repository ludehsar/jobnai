import { cache } from "react";
import { cookies } from "next/headers";
import { Resource } from "sst";
import { createClient } from "@openauthjs/openauth/client";
import { subjects } from "@jobnai/core/auth";

export const client = createClient({
  clientID: "web",
  issuer: Resource.MyAuth.url,
});

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

/** The access token, which the API needs as `Authorization: Bearer <token>`. */
export const getToken = async () => (await cookies()).get("access_token")?.value;

/** The logged-in user, or null. Checked once per request, however many components ask. */
export const getUser = cache(async () => {
  const token = await getToken();
  if (!token) return null;

  const verified = await client.verify(subjects, token);
  return verified.err ? null : verified.subject.properties;
});

/** The emailed code this browser is waiting to enter, if any. */
export async function getLogin() {
  const saved = (await cookies()).get("login")?.value;
  return saved ? (JSON.parse(saved) as { challenge: string; email: string }) : null;
}
