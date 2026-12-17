// The address login codes are sent from. It is a secret only to keep it out of
// this repo: `sst secret set EmailSender you@example.com`
const sender = new sst.Secret("EmailSender");
const email = new sst.aws.Email("MyEmail", { sender: sender.value });

const codes = new sst.aws.Dynamo("LoginCodes", {
  fields: { id: "string" },
  primaryIndex: { hashKey: "id" },
  ttl: "expireAt",
});

export const auth = new sst.aws.Auth("MyAuth", {
  issuer: {
    handler: "packages/functions/src/auth.handler",
    link: [email, codes],
  },
});
