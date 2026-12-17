import { createSubjects } from "@openauthjs/openauth/subject";
import { object, string } from "valibot";

// What an access token says about the logged-in user. Shared by the auth
// server, which issues tokens, and the apps, which verify them.
export const subjects = createSubjects({
  user: object({
    id: string(),
  }),
});

/** How long a login lasts: 30 days. */
export const SESSION_SECONDS = 60 * 60 * 24 * 30;
