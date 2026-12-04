import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { db8 } from "./lib/db8";
import { getClientIp } from "./lib/request-ip";

type AppRequestContext = {
  db: typeof db8;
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
    return handler.fetch(request, { context: { db: db8, ip: getClientIp(request.headers) } });
  },
});
