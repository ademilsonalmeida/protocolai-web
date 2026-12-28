import path from "node:path";

import { createRequestHandler } from "@react-router/express";
import compression from "compression";
import express, { type Express, type RequestHandler } from "express";
import type { ServerBuild } from "react-router";

import { log } from "./log.server";

export type WebServerOptions = {
  build: ServerBuild;
  /** Usa o protocolo e o host informados pelo proxy. Sem isso, os cabeçalhos dele são ignorados. */
  trustsProxy: boolean;
  /** Pede ao navegador que só acesse o endereço por HTTPS. */
  isHttpsOnly: boolean;
};

/**
 * Servidor HTTP da aplicação: arquivos do build e páginas do React Router.
 * @example createWebServer({ build, trustsProxy: true, isHttpsOnly: true }).listen(3000);
 */
export function createWebServer({ build, trustsProxy, isHttpsOnly }: WebServerOptions): Express {
  const clientDirectory = path.resolve(build.assetsBuildDirectory);
  const assets = path.join(clientDirectory, "assets");

  const app = express();
  app.disable("x-powered-by");
  // O React Router recusa um envio cuja origem difere da URL da requisição. Atrás de um proxy
  // HTTPS, a URL só fica correta com o protocolo e o host que ele informa.
  app.set("trust proxy", trustsProxy ? 1 : false);

  app.use(protectResponse(isHttpsOnly));
  app.use(compression());
  app.use("/assets", express.static(assets, { immutable: true, maxAge: "1y" }));
  app.use(express.static(clientDirectory));
  app.use(logRequest);
  app.use(createRequestHandler({ build }));
  return app;
}

/** Cabeçalhos de toda resposta. Os que só valem para páginas ficam em security-headers. */
function protectResponse(isHttpsOnly: boolean): RequestHandler {
  return (_request, response, next) => {
    response.setHeader("X-Content-Type-Options", "nosniff");
    if (isHttpsOnly) {
      response.setHeader("Strict-Transport-Security", "max-age=31536000");
    }

    next();
  };
}

const logRequest: RequestHandler = ({ method, path: requestPath }, response, next) => {
  const startedAt = performance.now();
  response.on("finish", () => {
    log("info", "request", {
      method,
      path: requestPath,
      status: response.statusCode,
      durationMs: Math.round(performance.now() - startedAt),
    });
  });
  next();
};
