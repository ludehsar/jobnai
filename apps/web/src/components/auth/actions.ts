"use server";

import { cookies } from "next/headers";
import { Resource } from "sst";
import {
  CODE_SECONDS,
  codeForm,
  emailForm,
  SESSION_SECONDS,
  type LoginError,
} from "@jobnai/core/auth";
import { cookieOptions, getLogin } from "@/lib/auth";

const messages: Record<LoginError, string> = {
  too_many_requests: "You’ve asked for several codes. Wait an hour, then try again.",
  send_failed: "We couldn’t send an email to that address. Check it, or try again in a minute.",
  wrong_code: "That code doesn’t match. Use the one in our latest email.",
  expired: "That code no longer works. Send a new one.",
};

async function callIssuer<T>(path: string, init: RequestInit): Promise<T | { error: string }> {
  try {
    const response = await fetch(Resource.MyAuth.url + path, {
      ...init,
      method: "POST",
      cache: "no-store",
    });
    const body = await response.json();
    if (response.ok) return body;
    if (body.error in messages) return { error: messages[body.error as LoginError] };
    throw new Error(`${response.status} ${body.error}`);
  } catch (error) {
    console.error("Auth server request failed", error);
    return { error: "Something went wrong on our side. Try again in a minute." };
  }
}

export async function requestCode(input: string): Promise<{ error?: string }> {
  const form = emailForm.safeParse({ email: input });
  if (!form.success) return { error: form.error.issues[0].message };

  const { email } = form.data;
  const result = await callIssuer<{ challenge: string }>("/code/request", {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  if ("error" in result) return result;

  (await cookies()).set("login", JSON.stringify({ challenge: result.challenge, email }), {
    ...cookieOptions,
    maxAge: CODE_SECONDS,
  });
  return {};
}

export async function verifyCode(input: string): Promise<{ error?: string }> {
  const form = codeForm.safeParse({ code: input });
  if (!form.success) return { error: form.error.issues[0].message };

  const login = await getLogin();
  if (!login) return { error: messages.expired };

  const result = await callIssuer<{ access_token: string }>("/token", {
    body: new URLSearchParams({
      grant_type: "client_credentials",
      provider: "code",
      client_id: "web",
      client_secret: "unused", // OpenAuth requires one; the emailed code is the proof
      challenge: login.challenge,
      code: form.data.code,
    }),
  });
  if ("error" in result) return result;

  const store = await cookies();
  store.set("access_token", result.access_token, { ...cookieOptions, maxAge: SESSION_SECONDS });
  store.delete("login");
  return {};
}

export async function changeEmail() {
  (await cookies()).delete("login");
}

export async function logout() {
  (await cookies()).delete("access_token");
}
