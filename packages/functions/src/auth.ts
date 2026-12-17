import { handle } from "hono/aws-lambda";
import { issuer } from "@openauthjs/openauth";
import { CodeProvider } from "@openauthjs/openauth/provider/code";
import { subjects, SESSION_SECONDS } from "@jobnai/core/auth";
import { codeScreens, expiredScreen } from "./auth-ui";

// ponytail: the email is the user ID. Look up or create the user here once there is a database.
async function getUser(email: string) {
  return email.trim().toLowerCase();
}

// No `allow` override: by default only localhost and this server's own domain
// can receive login codes. Deployed stages therefore need a custom domain.
const app = issuer({
  subjects,
  providers: {
    code: CodeProvider({
      request: codeScreens,
      sendCode: async (claims, code) => {
        const email = claims.email ?? "";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return { type: "invalid_claim", key: "email", value: email };
        }
        // Never log live login codes outside `sst dev`
        if (!process.env.SST_DEV) {
          throw new Error("Sending login codes by email is not set up yet");
        }
        console.log(email, code);
      },
    }),
  },
  // The signed-in screen promises this length
  ttl: { access: SESSION_SECONDS, refresh: SESSION_SECONDS },
  error: expiredScreen,
  success: async (ctx, value) => {
    if (value.provider === "code") {
      return ctx.subject("user", {
        id: await getUser(value.claims.email),
      });
    }
    throw new Error("Invalid provider");
  },
});

export const handler = handle(app);
