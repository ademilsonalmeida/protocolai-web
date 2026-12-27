import { RouterContextProvider } from "react-router";
import { expect, test, vi } from "vitest";
import { z } from "zod";

import {
  apiServer,
  apiUrl,
  http,
  HttpResponse,
  problem,
  tokensExpiringIn,
} from "../../tests/api-server";
import { apiContext, requireSession } from "./require-session.server";
import { provideSession, sessionContext } from "./session.server";
import type { Tokens } from "./tokens.server";

type Handler = (context: Readonly<RouterContextProvider>) => Promise<Response> | Response;

const page = "http://web.test/reclamacoes?pagina=2";

/** Executa uma requisição pelos middlewares, convertendo redirecionamentos lançados em resposta. */
async function run(cookie: string | undefined, handler: Handler, isProtected = true) {
  const request = new Request(page, { headers: cookie ? { Cookie: cookie } : {} });
  const context = new RouterContextProvider();
  const args = { request, url: new URL(page), context, params: {}, pattern: "/reclamacoes" };
  const answer = async () => handler(context);
  const attempt = async () => (isProtected ? requireSession(args, answer) : answer());
  return expectResponse(
    await provideSession(args, async () => expectResponse(await attempt().catch(thrownResponse))),
  );
}

function thrownResponse(thrown: unknown): Response {
  if (thrown instanceof Response) return thrown;
  throw thrown;
}

function expectResponse(result: Response | void): Response {
  if (!result) throw new Error("O middleware não devolveu uma resposta.");
  return result;
}

const cookieOf = (response: Response) => response.headers.get("Set-Cookie")?.split(";")[0];

async function signIn(tokens: Tokens): Promise<string> {
  const response = await run(
    undefined,
    (context) => {
      context.get(sessionContext).set("tokens", tokens);
      return new Response();
    },
    false,
  );
  return cookieOf(response)!;
}

test("sem sessão, leva ao login e guarda o destino", async () => {
  const response = await run(undefined, () => new Response("privado"));

  expect(response.status).toBe(302);
  expect(response.headers.get("Location")).toBe("/entrar?voltar=%2Freclamacoes%3Fpagina%3D2");
});

test("com token válido, atende sem regravar o cookie nem permitir cache", async () => {
  const cookie = await signIn(tokensExpiringIn(900));

  const response = await run(cookie, () => new Response("privado"));

  await expect(response.text()).resolves.toBe("privado");
  expect(response.headers.has("Set-Cookie")).toBe(false);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
});

test("abas simultâneas com token vencido renovam uma só vez", async () => {
  const renewals = vi.fn<(body: unknown) => void>();
  apiServer.use(
    http.post(apiUrl("/auth/refresh"), async ({ request }) => {
      renewals(await request.json());
      return HttpResponse.json(tokensExpiringIn(900, "novo"));
    }),
    http.get(apiUrl("/users/me"), ({ request }) =>
      HttpResponse.json(request.headers.get("Authorization")),
    ),
  );
  const cookie = await signIn(tokensExpiringIn(10, "abas"));
  const showToken: Handler = async (context) =>
    new Response(await context.get(apiContext).read("/users/me", z.string()));

  const responses = await Promise.all([run(cookie, showToken), run(cookie, showToken)]);

  expect(await Promise.all(responses.map((response) => response.text()))).toEqual([
    "Bearer access-novo",
    "Bearer access-novo",
  ]);
  expect(renewals).toHaveBeenCalledExactlyOnceWith({ refreshToken: "refresh-abas" });
  expect(cookieOf(responses[0])).toBeDefined();
});

test("refresh recusado encerra a sessão e avisa no login", async () => {
  apiServer.use(
    http.post(apiUrl("/auth/refresh"), () => problem(401, "INVALID_REFRESH_TOKEN", "Inválida.")),
  );
  const cookie = await signIn(tokensExpiringIn(-10, "recusado"));

  const response = await run(cookie, () => new Response("privado"));

  expect(response.headers.get("Location")).toMatch(/^\/entrar/);
  const next = await run(
    cookieOf(response),
    (context) => {
      const session = context.get(sessionContext);
      return Response.json({ isSignedIn: session.has("tokens"), notice: session.get("notice") });
    },
    false,
  );
  await expect(next.json()).resolves.toEqual({
    isSignedIn: false,
    notice: "Sua sessão expirou. Entre novamente.",
  });
});

test("token recusado durante o uso também encerra a sessão", async () => {
  apiServer.use(http.get(apiUrl("/users/me"), () => problem(401, "HTTP_401", "Unauthorized")));
  const cookie = await signIn(tokensExpiringIn(900));

  const response = await run(cookie, async (context) =>
    Response.json(await context.get(apiContext).read("/users/me", z.unknown())),
  );

  expect(response.headers.get("Location")).toMatch(/^\/entrar/);
  expect(response.headers.has("Set-Cookie")).toBe(true);
});

test("com a API fora do ar, mantém a sessão e responde 503", async () => {
  apiServer.use(http.post(apiUrl("/auth/refresh"), () => HttpResponse.error()));
  const cookie = await signIn(tokensExpiringIn(-10, "fora"));

  const attempt = run(cookie, () => new Response("privado"));

  await expect(attempt).rejects.toMatchObject({ init: { status: 503 } });
});
