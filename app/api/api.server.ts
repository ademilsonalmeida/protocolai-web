import { data } from "react-router";
import type { z } from "zod";

import { config } from "~/config.server";
import { log } from "~/http/log.server";

import { ApiError, readProblem, unreachable } from "./api-error.server";

const defaultTimeout = 15_000;
// Cobre a transferência inteira, que segue o ritmo da conexão do usuário.
const downloadTimeout = 300_000;

type Method = "GET" | "POST" | "PUT" | "DELETE";

type SendOptions = { body?: unknown; timeout?: number };

type Credentials = {
  accessToken?: string;
  /** Valor de X-Forwarded-For, para que os limites da API contem cada visitante em separado. */
  forwardedFor?: string | null;
  /** Encerra a sessão quando a API recusa o token. Deve lançar o redirecionamento. */
  onUnauthorized?: () => never;
};

export type Api = ReturnType<typeof createApi>;

/**
 * Cliente da API do Protocolaí em nome de um visitante ou usuário.
 * @example const profile = await createApi({ accessToken }).read("/users/me", profileSchema);
 */
export function createApi(credentials: Credentials = {}) {
  async function request(method: Method, path: string, options: SendOptions = {}) {
    const response = await call(credentials, method, path, options);
    if (response.ok) {
      return response;
    }

    const error = await readProblem(response);
    if (error.status === 401 && error.code !== "INVALID_CREDENTIALS") {
      credentials.onUnauthorized?.();
    }

    throw error;
  }

  return {
    /** Envia uma mudança e devolve a resposta validada. Falhas são lançadas como {@link ApiError}. */
    async send<T>(method: Method, path: string, schema: z.ZodType<T>, options?: SendOptions) {
      const response = await request(method, path, options);
      return schema.parse(await response.json());
    },

    /** Envia uma mudança cujo resultado não interessa ao chamador. */
    async run(method: Method, path: string, options?: SendOptions): Promise<void> {
      const response = await request(method, path, options);
      await response.body?.cancel();
    },

    /** Lê dados para uma página. Falhas esperadas viram a página de erro correspondente. */
    async read<T>(path: string, schema: z.ZodType<T>): Promise<T> {
      const response = await request("GET", path).catch(toErrorPage);
      return schema.parse(await response.json());
    },

    /** Abre um arquivo sem carregá-lo inteiro na memória. */
    open: (path: string): Promise<Response> =>
      request("GET", path, { timeout: downloadTimeout }).catch(toErrorPage),
  };
}

function toErrorPage(error: unknown): never {
  if (error instanceof ApiError && [404, 429, 503].includes(error.status)) {
    throw data(null, { status: error.status === 404 ? 404 : 503 });
  }

  throw error;
}

async function call(
  credentials: Credentials,
  method: Method,
  path: string,
  { body, timeout = defaultTimeout }: SendOptions,
): Promise<Response> {
  const startedAt = performance.now();
  try {
    const response = await fetch(`${config.apiUrl}/api/v1${path}`, {
      method,
      headers: headersFor(credentials, body),
      body: body === undefined || body instanceof FormData ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(timeout),
    });
    logCall(method, path, startedAt, response.status);
    return response;
  } catch (error) {
    logCall(method, path, startedAt, undefined, error);
    throw unreachable(error);
  }
}

function headersFor(credentials: Credentials, body: unknown): Headers {
  const headers = new Headers({ Accept: "application/json, application/problem+json" });
  if (credentials.accessToken) {
    headers.set("Authorization", `Bearer ${credentials.accessToken}`);
  }

  if (credentials.forwardedFor) {
    headers.set("X-Forwarded-For", credentials.forwardedFor);
  }

  // Em FormData, o fetch define o tipo com o separador das partes.
  if (body !== undefined && !(body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  return headers;
}

function logCall(
  method: Method,
  path: string,
  startedAt: number,
  status?: number,
  error?: unknown,
): void {
  const isFailure = status === undefined || status >= 500;
  log(isFailure ? "warn" : "info", "api_call", {
    method,
    path: path.split("?")[0],
    status,
    durationMs: Math.round(performance.now() - startedAt),
    error: error instanceof Error ? error.name : undefined,
  });
}
