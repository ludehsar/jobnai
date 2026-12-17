import { handle } from "hono/aws-lambda";
import { issuer } from "@openauthjs/openauth";
import type { Provider } from "@openauthjs/openauth/provider/provider";
import {
  codeForm,
  emailForm,
  SESSION_SECONDS,
  subjects,
  type LoginError,
} from "@jobnai/core/auth";
import { checkCode, createCode } from "./login-codes";
import { sendCode } from "./send-code";

// ponytail: the email is the user ID. Look up or create the user here once there is a database.
async function getUser(email: string) {
  return email;
}

const failed = (error: LoginError) => Response.json({ error }, { status: 400 });

// The web app has the forms and calls this from its server: first to have a code
// emailed, then to trade the code for a token.
const emailCode: Provider<{ email: string } | { error: LoginError }> = {
  type: "code",
  init(routes) {
    // ponytail: limited per email address only. Add a limit per IP (AWS WAF)
    // before launch, or a script can use up the email quota.
    routes.post("/request", async (c) => {
      const form = emailForm.safeParse(await c.req.json().catch(() => null));
      if (!form.success) return failed("send_failed");

      const created = await createCode(form.data.email);
      if (!created) return failed("too_many_requests");
      try {
        await sendCode(form.data.email, created.code);
      } catch (error) {
        console.error("Could not email a login code", error);
        return failed("send_failed");
      }
      return c.json({ challenge: created.challenge });
    });
  },
  // `POST /token` with the client_credentials grant ends up here
  async client({ params }) {
    const form = codeForm.safeParse(params);
    return form.success
      ? checkCode(params.challenge ?? "", form.data.code)
      : { error: "wrong_code" };
  },
};

const app = issuer({
  subjects,
  providers: { code: emailCode },
  // Logins never go through redirects, so no site may ask for one
  allow: async () => false,
  // The signed-in screen promises this length
  ttl: { access: SESSION_SECONDS, refresh: SESSION_SECONDS },
  success: async (ctx, value) => {
    if ("error" in value) return failed(value.error);
    return ctx.subject("user", { id: await getUser(value.email) });
  },
});

export const handler = handle(app);
