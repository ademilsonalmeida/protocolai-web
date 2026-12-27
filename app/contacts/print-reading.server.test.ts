import { expect, test } from "vitest";

import { createApi } from "~/api/api.server";

import { apiServer, apiUrl, http, HttpResponse } from "../../tests/api-server";
import { printSchema, readPrint } from "./print-reading.server";

const print = new File(["imagem"], "print.png", { type: "image/png" });

test("converte a leitura em valores do formulário e deixa vazio o que não foi lido", async () => {
  apiServer.use(
    http.post(apiUrl("/extractions"), async ({ request }) => {
      const form = await request.formData();
      expect(form.get("consent")).toBe("true");
      expect(form.get("file")).toBeInstanceOf(File);
      return HttpResponse.json({
        companyName: "Operadora Exemplo",
        protocolNumber: "2026000123",
        occurredAt: "2026-11-09T14:20:00-03:00",
        channel: "Chat",
        summary: null,
      });
    }),
  );

  await expect(readPrint(createApi(), print)).resolves.toEqual({
    companyName: "Operadora Exemplo",
    channel: "Chat",
    occurredAt: "2026-11-09T14:20",
    protocolNumber: "2026000123",
    notes: undefined,
  });
});

test("sem autorização, a imagem não é aceita para envio", () => {
  const result = printSchema.safeParse({ file: print });

  expect(result.error?.issues[0]?.message).toBe("Autorize o envio da imagem para continuar.");
});
