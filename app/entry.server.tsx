import { randomBytes } from "node:crypto";
import { PassThrough } from "node:stream";

import { createReadableStreamFromReadable } from "@react-router/node";
import { isbot } from "isbot";
import { renderToPipeableStream } from "react-dom/server";
import {
  type EntryContext,
  type HandleErrorFunction,
  isRouteErrorResponse,
  ServerRouter,
} from "react-router";

import { describeError, log } from "~/http/log.server";
import { setSecurityHeaders } from "~/http/security-headers.server";
// Validada ao carregar o módulo: configuração errada impede o servidor de iniciar.
import "~/config.server";

export const streamTimeout = 5_000;

export default function handleRequest(
  request: Request,
  statusCode: number,
  headers: Headers,
  routerContext: EntryContext,
): Promise<Response> | Response {
  const nonce = randomBytes(16).toString("base64");
  setSecurityHeaders(headers, nonce, import.meta.env.PROD);
  headers.set("Content-Type", "text/html; charset=utf-8");

  if (request.method === "HEAD") {
    return new Response(null, { status: statusCode, headers });
  }

  return renderDocument(request, { statusCode, headers, routerContext, nonce });
}

type DocumentOptions = {
  statusCode: number;
  headers: Headers;
  routerContext: EntryContext;
  nonce: string;
};

function renderDocument(request: Request, options: DocumentOptions): Promise<Response> {
  const { headers, routerContext, nonce } = options;
  const readyOption = isbot(request.headers.get("user-agent")) ? "onAllReady" : "onShellReady";

  return new Promise((resolve, reject) => {
    let { statusCode } = options;
    let isShellRendered = false;

    const { pipe, abort } = renderToPipeableStream(
      <ServerRouter context={routerContext} url={request.url} nonce={nonce} />,
      {
        nonce,
        [readyOption]() {
          isShellRendered = true;
          const body = new PassThrough({
            final(callback) {
              clearTimeout(abortTimer);
              callback();
            },
          });
          pipe(body);
          resolve(
            new Response(createReadableStreamFromReadable(body), { status: statusCode, headers }),
          );
        },
        onShellError(error: unknown) {
          clearTimeout(abortTimer);
          reject(error instanceof Error ? error : new Error(String(error)));
        },
        onError(error: unknown) {
          statusCode = 500;
          // Antes da primeira parte, o erro rejeita a promessa e chega a handleError.
          if (isShellRendered) {
            log("error", "render_failed", describeError(error));
          }
        },
      },
    );

    // Depois do limite das promessas, para que a falha delas ainda seja enviada.
    const abortTimer = setTimeout(abort, streamTimeout + 1_000);
  });
}

export const handleError: HandleErrorFunction = (error, { request }) => {
  // Um 404 é resposta esperada, não defeito.
  if (!request.signal.aborted && !isRouteErrorResponse(error)) {
    log("error", "request_failed", {
      method: request.method,
      path: new URL(request.url).pathname,
      ...describeError(error),
    });
  }
};
