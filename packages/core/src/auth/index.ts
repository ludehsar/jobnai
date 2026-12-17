import { createSubjects } from "@openauthjs/openauth/subject";
import { z } from "zod";

// What an access token says about the logged-in user. Shared by the auth
// server, which issues tokens, and the apps, which verify them.
export const subjects = createSubjects({
  user: z.object({
    id: z.string(),
  }),
});

// Checked in the form for quick feedback, and again on the servers
export const emailForm = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Enter a full email address, like name@example.com.")),
});
export const codeForm = z.object({
  code: z.string().regex(/^\d{6}$/, "Enter all six digits."),
});

/** How long a login lasts: 30 days. */
export const SESSION_SECONDS = 60 * 60 * 24 * 30;

/** How long an emailed code works: 10 minutes. */
export const CODE_SECONDS = 60 * 10;

/** Why a login step failed. */
export type LoginError = "too_many_requests" | "send_failed" | "wrong_code" | "expired";
