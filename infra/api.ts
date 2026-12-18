import { auth } from "./auth";
import { database } from "./database";
import { bucket } from "./storage";

export const myApi = new sst.aws.Function("MyApi", {
  url: true,
  link: [bucket],
  handler: "packages/functions/src/api.handler"
});

// People's data goes through this API; only its functions can reach the database.
// The web app calls it from its server with the person's access token.
export const api = new sst.aws.ApiGatewayV2("Api", {
  // Only servers call it, so no browser needs CORS
  cors: false,
  transform: {
    route: { handler: { link: [database, auth] } },
  },
});
api.route("GET /profile", "packages/functions/src/profile.get");
api.route("PUT /profile/{section}", "packages/functions/src/profile.save");
