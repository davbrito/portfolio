import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { db } from "./db";
import { getClientIp } from "./lib/request-ip";

type AppRequestContext = {
  db: typeof db;
  ip: string | undefined;
};

declare module "@tanstack/react-start" {
  interface Register {
    server: {
      requestContext: AppRequestContext;
    };
  }
}

export default createServerEntry({
  async fetch(request) {
    return handler.fetch(request, { context: { db, ip: getClientIp(request.headers) } });
  },
});
