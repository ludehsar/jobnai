import { cookies } from "next/headers";
import { Resource } from "sst";
import { createClient } from "@openauthjs/openauth/client";
import { SESSION_SECONDS, subjects } from "@jobnai/core/auth";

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

export async function setTokens(access: string, refresh: string) {
  const store = await cookies();
  const options = { ...cookieOptions, maxAge: SESSION_SECONDS };

  store.set("access_token", access, options);
  store.set("refresh_token", refresh, options);
}

/**
 * The logged-in user, or null. Safe to call while rendering: it never refreshes
 * tokens, because cookies can't be set then. `/login` renews an expired session.
 */
export async function getUser() {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return null;

  const verified = await client.verify(subjects, token);
  return verified.err ? null : verified.subject.properties;
}
