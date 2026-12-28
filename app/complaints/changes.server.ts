import { z } from "zod";

import type { Api } from "~/api/api.server";
import { missingMessages } from "~/forms/missing-messages";

import { requiredText, typedDate } from "./schemas";

const occurredAt = typedDate;
const contactId = z.guid();

/** Mudanças feitas na página da reclamação. O campo `intent` diz qual formulário foi enviado. */
export const changeSchema = z.discriminatedUnion("intent", [
  z.object({
    intent: z.literal("registrar-resposta"),
    answeredAt: typedDate,
    summary: requiredText(4000, missingMessages.answer),
  }),
  z.object({ intent: z.literal("registrar-suspensao"), occurredAt }),
  z.object({ intent: z.literal("pedir-historico"), occurredAt }),
  z.object({ intent: z.literal("receber-historico"), occurredAt }),
  z.object({ intent: z.literal("resolver") }),
  z.object({ intent: z.literal("reabrir") }),
  z.object({ intent: z.literal("excluir") }),
  z.object({ intent: z.literal("pedir-gravacao"), contactId, occurredAt }),
  z.object({ intent: z.literal("remover-contato"), contactId }),
  z.object({ intent: z.literal("remover-prova"), evidenceId: z.guid() }),
]);

export type Change = z.infer<typeof changeSchema>;

const notices: Record<Change["intent"], string> = {
  "registrar-resposta": "Resposta da empresa registrada.",
  "registrar-suspensao": "Suspensão registrada.",
  "pedir-historico": "Pedido de histórico registrado.",
  "receber-historico": "Recebimento do histórico registrado.",
  resolver: "Reclamação marcada como resolvida.",
  reabrir: "Reclamação reaberta.",
  excluir: "Reclamação excluída.",
  "pedir-gravacao": "Pedido de gravação registrado.",
  "remover-contato": "Contato removido.",
  "remover-prova": "Prova removida.",
};

/** Aplica a mudança na API e devolve o aviso para o usuário. */
export async function applyChange(api: Api, complaintId: string, change: Change): Promise<string> {
  const complaint = `/complaints/${complaintId}`;
  switch (change.intent) {
    case "registrar-resposta": {
      const { answeredAt, summary } = change;
      await api.run("POST", `${complaint}/answer`, { body: { answeredAt, summary } });
      break;
    }
    case "registrar-suspensao":
      await api.run("POST", `${complaint}/charge-suspension`, occurrence(change));
      break;
    case "pedir-historico":
      await api.run("POST", `${complaint}/history-request`, occurrence(change));
      break;
    case "receber-historico":
      await api.run("POST", `${complaint}/history-receipt`, occurrence(change));
      break;
    case "resolver":
      await api.run("POST", `${complaint}/resolve`);
      break;
    case "reabrir":
      await api.run("POST", `${complaint}/reopen`);
      break;
    case "excluir":
      await api.run("DELETE", complaint);
      break;
    case "pedir-gravacao": {
      const path = `${complaint}/contacts/${change.contactId}/recording-request`;
      await api.run("POST", path, occurrence(change));
      break;
    }
    case "remover-contato":
      await api.run("DELETE", `${complaint}/contacts/${change.contactId}`);
      break;
    case "remover-prova":
      await api.run("DELETE", `${complaint}/evidences/${change.evidenceId}`);
      break;
  }

  return notices[change.intent];
}

const occurrence = ({ occurredAt: date }: { occurredAt: string }) => ({
  body: { occurredAt: date },
});
