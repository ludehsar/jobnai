"use server";

import { Resource } from "sst";
import { getToken } from "@/lib/auth";

/** Saves one section through the API, which checks who is signed in and what was sent. */
export async function saveProfileSection(section: string, data: unknown): Promise<{ error?: string }> {
  const response = await fetch(`${Resource.Api.url}/profile/${encodeURIComponent(section)}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${await getToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (response.ok) return {};
  if (response.status === 401) return { error: "You’ve been signed out. Reload the page and sign in to save." };

  const body = await response.json().catch(() => ({}));
  if (response.status === 400 && typeof body.error === "string") return { error: body.error };
  console.error("Saving a profile section failed", response.status, body);
  return { error: "We couldn’t save that on our side. Try again in a minute." };
}
