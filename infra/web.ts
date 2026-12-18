import { api, myApi } from "./api";
import { auth } from "./auth";
import { bucket } from "./storage";

export const web = new sst.aws.Nextjs("MyWeb", {
  path: "apps/web",
  link: [bucket, myApi, api, auth],
  // SST's default OpenNext (3.9.14) fails to build Next.js 16.5
  openNextVersion: "4.3.1",
});
