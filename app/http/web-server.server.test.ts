import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { passthrough } from "msw";
import type { ServerBuild } from "react-router";
import { afterAll, beforeAll, beforeEach, expect, onTestFinished, test, vi } from "vitest";

import { apiServer, http } from "../../tests/api-server";
import { createWebServer, type WebServerOptions } from "./web-server.server";

const publicOrigin = "https://protocolai.example";
let clientDirectory: string;

beforeAll(async () => {
  clientDirectory = await mkdtemp(path.join(tmpdir(), "protocolai-web-"));
  await mkdir(path.join(clientDirectory, "assets"));
  await writeFile(path.join(clientDirectory, "assets", "app.js"), "export {};");
});

afterAll(() => rm(clientDirectory, { recursive: true }));

const output = vi.spyOn(process.stdout, "write");

beforeEach(() => {
  apiServer.use(http.all("http://127.0.0.1:*/*", () => passthrough()));
  output.mockReset().mockReturnValue(true);
});

test("aceita o envio da origem pública informada por um proxy confiável", async () => {
  const address = await start({ trustsProxy: true });

  const response = await submit(address, {
    Origin: publicOrigin,
    "X-Forwarded-Proto": "https",
    "X-Forwarded-Host": "protocolai.example",
  });

  expect(response.status).toBe(200);
  await expect(response.text()).resolves.toBe(`recebido em ${publicOrigin}/`);
});

test.each([
  { situation: "com proxy confiável", trustsProxy: true, origin: "https://outro.example" },
  { situation: "sem proxy confiável", trustsProxy: false, origin: "https://outro.example" },
  { situation: "que forja um proxy", trustsProxy: false, origin: publicOrigin },
])("recusa o envio de outra origem $situation", async ({ trustsProxy, origin }) => {
  const address = await start({ trustsProxy });

  const response = await submit(address, {
    Origin: origin,
    "X-Forwarded-Proto": "https",
    "X-Forwarded-Host": "protocolai.example",
  });

  expect(response.status).toBe(400);
});

test("aceita o envio da mesma origem sem proxy", async () => {
  const address = await start({ trustsProxy: false });

  const response = await submit(address, { Origin: address });

  expect(response.status).toBe(200);
});

const everyKindOfResponse = ["/", "/_.data", "/arquivo", "/saida", "/assets/app.js", "/nao-existe"];

test.each(everyKindOfResponse)("protege a resposta de %s", async (url) => {
  const address = await start({ isHttpsOnly: true });

  const { headers } = await fetch(address + url, { redirect: "manual" });

  expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
  expect(headers.get("Strict-Transport-Security")).toBe("max-age=31536000");
  expect(headers.has("X-Powered-By")).toBe(false);
});

test("não exige HTTPS quando o cookie é aceito em HTTP", async () => {
  const address = await start({ isHttpsOnly: false });

  const { headers } = await fetch(address);

  expect(headers.has("Strict-Transport-Security")).toBe(false);
});

test("guarda os arquivos do build por um ano", async () => {
  const address = await start();

  const { headers } = await fetch(`${address}/assets/app.js`);

  expect(headers.get("Cache-Control")).toBe("public, max-age=31536000, immutable");
});

test("registra a requisição sem os valores da consulta", async () => {
  const address = await start();

  await fetch(`${address}/arquivo?voltar=segredo`);

  await vi.waitFor(() => expect(output).toHaveBeenCalled());
  const line = String(output.mock.lastCall?.[0]);
  expect(JSON.parse(line)).toMatchObject({
    event: "request",
    method: "GET",
    path: "/arquivo",
    status: 200,
  });
  expect(line).not.toContain("segredo");
});

async function start(options: Partial<WebServerOptions> = {}): Promise<string> {
  const app = createWebServer({
    build: buildWith(clientDirectory),
    trustsProxy: false,
    isHttpsOnly: false,
    ...options,
  });
  const server = app.listen(0, "127.0.0.1");
  onTestFinished(() => void server.close());
  await new Promise((resolve) => server.once("listening", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("O servidor não abriu uma porta.");
  return `http://127.0.0.1:${address.port}`;
}

const submit = (address: string, headers: Record<string, string>) =>
  fetch(address, { method: "POST", headers, body: new URLSearchParams({ email: "a@b.co" }) });

/** Aplicação mínima com uma página, um arquivo e um redirecionamento. */
function buildWith(assetsBuildDirectory: string): ServerBuild {
  const page = {
    default: () => null,
    loader: () => null,
    action: ({ request }: { request: Request }) => `recebido em ${request.url}`,
  };
  // O tipo do React Router exige uma página, que uma rota de arquivo não tem.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const file = { loader: () => new Response("arquivo") } as unknown as typeof page;
  const exit = { ...page, loader: () => Response.redirect(`${publicOrigin}/`, 302) };

  return {
    entry: {
      module: {
        default: (_request, status, headers, { staticHandlerContext }) =>
          new Response(String(staticHandlerContext.actionData?.page ?? ""), { status, headers }),
      },
    },
    routes: {
      page: { id: "page", path: "/", module: page },
      file: { id: "file", path: "arquivo", module: file },
      exit: { id: "exit", path: "saida", module: exit },
    },
    assets: { entry: { imports: [], module: "" }, routes: {}, url: "", version: "1" },
    publicPath: "/",
    assetsBuildDirectory,
    future: {},
    ssr: true,
    isSpaMode: false,
    prerender: [],
    routeDiscovery: { mode: "initial", manifestPath: "/__manifest" },
  };
}
