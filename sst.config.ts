/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "jobnai",
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: ["production"].includes(input?.stage),
      home: "aws",
      providers: {
        aws: {
          profile: process.env.AWS_PROFILE,
        }
      }
    };
  },
  async run() {
    await import("./infra/links");
    const storage = await import("./infra/storage");
    await import("./infra/api");
    await import("./infra/web");

    return {
      MyBucket: storage.bucket.name,
    };
  },
});
