import { expect, test } from "vitest";
import { z } from "zod";

import { apiServer, apiUrl, http, HttpResponse, problem } from "../../tests/api-server";
import { createApi } from "./api.server";

const send = (body: unknown = {}) =>
  createApi({ accessToken: "abc" }).send("POST", "/complaints", z.object({ id: z.string() }), {
    body,
  });

test("envia JSON com o token e devolve a resposta validada", async () => {
  apiServer.use(
    http.post(apiUrl("/complaints"), async ({ request }) => {
      expect(request.headers.get("Authorization")).toBe("Bearer abc");
      expect(await request.json()).toEqual({ subject: "Fatura" });
      return HttpResponse.json({ id: "1", extra: true });
    }),
  );

  await expect(send({ subject: "Fatura" })).resolves.toEqual({ id: "1" });
});

test("traduz a recusa da API com os erros de cada campo", async () => {
  apiServer.use(
    http.post(apiUrl("/complaints"), () =>
      problem(400, "DATE_IN_FUTURE", "A data não pode estar no futuro.", {
        registeredAt: ["A data não pode estar no futuro."],
      }),
    ),
  );

  await expect(send()).rejects.toMatchObject({
    status: 400,
    code: "DATE_IN_FUTURE",
    fieldErrors: { registeredAt: "A data não pode estar no futuro." },
  });
});

test("não repassa a mensagem de uma falha interna", async () => {
  apiServer.use(
    http.post(apiUrl("/complaints"), () => problem(500, "HTTP_500", "NullReferenceException")),
  );

  await expect(send()).rejects.toThrow("O servidor não conseguiu concluir o pedido.");
});

test("trata a API inacessível como indisponibilidade", async () => {
  apiServer.use(http.post(apiUrl("/complaints"), () => HttpResponse.error()));

  await expect(send()).rejects.toMatchObject({ status: 503, code: "API_UNREACHABLE" });
});

test.each([
  { status: 404, page: 404 },
  { status: 429, page: 503 },
])("na leitura, $status da API vira página de erro $page", async ({ status, page }) => {
  apiServer.use(http.get(apiUrl("/complaints/1"), () => problem(status, "X", "Mensagem")));

  await expect(createApi().read("/complaints/1", z.unknown())).rejects.toMatchObject({
    init: { status: page },
  });
});
