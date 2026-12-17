import { SendEmailCommand, SESv2Client } from "@aws-sdk/client-sesv2";
import { Resource } from "sst";
import { CODE_SECONDS } from "@jobnai/core/auth";

const ses = new SESv2Client();
const expiry = `It works for ${CODE_SECONDS / 60} minutes. If you didn’t ask for it, you can ignore this email.`;

export async function sendCode(email: string, code: string) {
  // Never log live login codes outside `sst dev`
  if (process.env.SST_DEV) console.log(email, code);

  await ses.send(
    new SendEmailCommand({
      FromEmailAddress: `jobnai <${Resource.MyEmail.sender}>`,
      Destination: { ToAddresses: [email] },
      Content: {
        Simple: {
          Subject: { Data: `${code} is your jobnai sign-in code` },
          Body: {
            Text: { Data: `Your jobnai sign-in code is ${code}\n\n${expiry}` },
            Html: {
              Data: `<!doctype html><html lang="en"><body style="margin:0;padding:32px 16px;background:#f1f3f8;font-family:Helvetica,Arial,sans-serif;color:#111a33">
<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:440px;background:#ffffff;border-radius:12px">
<tr><td style="padding:20px 32px;background:#111a33;border-radius:12px 12px 0 0;color:#ffb765;font-size:20px;font-weight:bold">jobnai</td></tr>
<tr><td style="padding:32px">
<h1 style="margin:0 0 8px;font-size:22px">Your sign-in code</h1>
<p style="margin:24px 0;font-size:36px;font-weight:bold;letter-spacing:8px">${code}</p>
<p style="margin:0;font-size:15px;line-height:1.5;color:#555e75">${expiry}</p>
</td></tr></table></body></html>`,
            },
          },
        },
      },
    }),
  );
}
