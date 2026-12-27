import { expect, test } from "vitest";

import { createApi } from "~/api/api.server";

import { apiServer, http, HttpResponse } from "../../tests/api-server";
import { applyChange, changeSchema } from "./changes.server";

const id = "0193a1b2-0000-7000-8000-000000000001";
const item = "0193a1b2-0000-7000-8000-000000000002";
const occurredAt = "2026-11-10T09:00";
const sentDate = { occurredAt: "2026-11-10T09:00:00-03:00" };

test.each([
  [
    { intent: "registrar-resposta", answeredAt: occurredAt, summary: "Negado.\r\nSem motivo." },
    "POST /answer",
    { answeredAt: sentDate.occurredAt, summary: "Negado.\nSem motivo." },
  ],
  [{ intent: "registrar-suspensao", occurredAt }, "POST /charge-suspension", sentDate],
  [{ intent: "pedir-historico", occurredAt }, "POST /history-request", sentDate],
  [{ intent: "receber-historico", occurredAt }, "POST /history-receipt", sentDate],
  [{ intent: "resolver" }, "POST /resolve", undefined],
  [{ intent: "reabrir" }, "POST /reopen", undefined],
  [{ intent: "excluir" }, "DELETE ", undefined],
  [
    { intent: "pedir-gravacao", contactId: item, occurredAt },
    `POST /contacts/${item}/recording-request`,
    sentDate,
  ],
  [{ intent: "remover-contato", contactId: item }, `DELETE /contacts/${item}`, undefined],
  [{ intent: "remover-prova", evidenceId: item }, `DELETE /evidences/${item}`, undefined],
])("$intent chama a operação correspondente", async (fields, operation, body) => {
  const calls: unknown[] = [];
  apiServer.use(
    http.all("http://api.test/*", async ({ request }) => {
      const path = new URL(request.url).pathname.replace(`/api/v1/complaints/${id}`, "");
      const text = await request.text();
      calls.push([`${request.method} ${path}`, text ? JSON.parse(text) : undefined]);
      return new HttpResponse(null, { status: 204 });
    }),
  );

  const notice = await applyChange(createApi(), id, changeSchema.parse(fields));

  expect(calls).toEqual([[operation, body]]);
  expect(notice).toMatch(/\.$/);
});
