import { http, HttpResponse } from "msw/http";
import { setupServer } from "msw/node";

/** API falsa no nível HTTP. Cada teste registra as respostas de que precisa. */
export const apiServer = setupServer();

export const apiUrl = (path: string): string => `http://api.test/api/v1${path}`;

export const problem = (status: number, code: string, title: string, errors?: object) =>
  HttpResponse.json({ status, code, title, errors }, { status });

export const tokensExpiringIn = (seconds: number, id = "1") => ({
  accessToken: `access-${id}`,
  accessTokenExpiresAt: new Date(Date.now() + seconds * 1_000).toISOString(),
  refreshToken: `refresh-${id}`,
});

export { http, HttpResponse };
