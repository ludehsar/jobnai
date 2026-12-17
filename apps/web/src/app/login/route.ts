import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { subjects } from "@jobnai/core/auth";
import { client, cookieOptions, setTokens } from "@/lib/auth";

/** Renews an expired session, or starts a new login on the auth server. */
export async function GET() {
  const store = await cookies();
  const access = store.get("access_token")?.value;

  if (access) {
    const verified = await client.verify(subjects, access, {
      refresh: store.get("refresh_token")?.value,
    });
    if (!verified.err) {
      if (verified.tokens) {
        await setTokens(verified.tokens.access, verified.tokens.refresh);
      }
      redirect("/");
    }
  }

  const host = (await headers()).get("host");
  const protocol = host?.startsWith("localhost") ? "http" : "https";
  const redirectURI = `${protocol}://${host}/api/callback`;
  const { challenge, url } = await client.authorize(redirectURI, "code", {
    pkce: true,
  });

  // The callback uses this to check that the login was started by this browser
  store.set("auth_challenge", JSON.stringify({ ...challenge, redirectURI }), {
    ...cookieOptions,
    maxAge: 60 * 60,
  });
  redirect(url);
}
