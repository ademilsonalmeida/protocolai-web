import * as build from "virtual:react-router/server-build";

import { config } from "~/config.server";
import { log } from "~/http/log.server";
import { createWebServer } from "~/http/web-server.server";

const { port, trustsProxy, isCookieSecure } = config;

const app = createWebServer({ build, trustsProxy, isHttpsOnly: isCookieSecure });
const server = app.listen(port, (error) => {
  if (error) throw error;
  log("info", "server_started", { port, trustsProxy });
});

// Termina as respostas em andamento antes de encerrar.
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.once(signal, () => server.close());
}
