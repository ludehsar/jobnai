import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { client, setTokens } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");

  const store = await cookies();
  const saved = store.get("auth_challenge")?.value;
  store.delete("auth_challenge");

  const challenge = saved ? JSON.parse(saved) : null;
  if (!code || !challenge || params.get("state") !== challenge.state) {
    console.error("Invalid login attempt", params.get("error") ?? "");
    redirect("/login/failed");
  }

  const exchanged = await client.exchange(
    code,
    challenge.redirectURI,
    challenge.verifier,
  );
  if (exchanged.err) {
    console.error("Login code exchange failed", exchanged.err.message);
    redirect("/login/failed");
  }

  await setTokens(exchanged.tokens.access, exchanged.tokens.refresh);
  redirect("/");
}
