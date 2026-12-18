"use client";

import { useSyncExternalStore } from "react";

// ponytail: saved jobs live in this browser only. Store them with the account
// once there is a database for people's data.
const KEY = "jobnai:saved-jobs";
const listeners = new Set<() => void>();

function subscribe(changed: () => void) {
  listeners.add(changed);
  addEventListener("storage", changed);
  return () => {
    listeners.delete(changed);
    removeEventListener("storage", changed);
  };
}

function parse(saved: string): string[] {
  try {
    const ids = JSON.parse(saved);
    return Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

/** The ids of jobs saved in this browser, and a way to save or unsave one. */
export function useSavedJobs() {
  const saved = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) ?? "[]", () => "[]");
  const ids = parse(saved);

  const toggle = (id: string) => {
    const next = ids.includes(id) ? ids.filter((each) => each !== id) : [...ids, id];
    localStorage.setItem(KEY, JSON.stringify(next));
    listeners.forEach((changed) => changed());
  };
  return [ids, toggle] as const;
}
