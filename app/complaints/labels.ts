import { formatDate, formatDateTime, relativeTo } from "~/dates";

import type { Category, Channel, Deadline, Sector, Status } from "./schemas";

export const sectorLabels: Record<Sector, string> = {
  FederallyRegulated: "Telefonia, internet, energia, plano de saúde ou aviação",
  DigitalFinancialService: "Banco, cartão ou pagamento digital",
  Other: "Outra empresa",
};

export const categoryLabels: Record<Category, string> = {
  General: "Reclamação geral",
  UndueCharge: "Cobrança indevida",
  UnsolicitedService: "Serviço não solicitado",
  Cancellation: "Cancelamento",
};

export const statusLabels: Record<Status, string> = {
  Open: "Sem resposta da empresa",
  Answered: "Respondida pela empresa",
  Resolved: "Resolvida",
};

export const channelLabels: Record<Channel, string> = {
  Phone: "Telefone",
  Chat: "Chat",
  Messaging: "Aplicativo de mensagens",
  Email: "E-mail",
  InPerson: "Atendimento presencial",
};

export const deadlineLabels: Record<Deadline["kind"], string> = {
  ProviderResponse: "Resposta da empresa",
  ChargeSuspension: "Suspensão da cobrança ou do serviço",
  HistoryDelivery: "Envio do histórico",
  RecordingRetention: "Guarda mínima da gravação",
};

const statusOfDeadline: Record<Deadline["status"], string> = {
  OnTrack: "Em andamento",
  DueSoon: "Vence em breve",
  Overdue: "Vencido",
  Fulfilled: "Cumprido",
  FulfilledLate: "Cumprido com atraso",
};

// Na guarda de gravação, "cumprido" significa que o consumidor pediu a gravação a tempo.
const statusOfRetention: Record<Deadline["status"], string> = {
  OnTrack: "Em andamento",
  DueSoon: "Termina em breve",
  Overdue: "Encerrado",
  Fulfilled: "Gravação pedida no prazo",
  FulfilledLate: "Gravação pedida após o prazo",
};

export const deadlineStatusLabel = ({ kind, status }: Deadline): string =>
  (kind === "RecordingRetention" ? statusOfRetention : statusOfDeadline)[status];

/** Frase com o vencimento: "Vence em 3 dias, 9 de novembro de 2026". */
export function describeDue({ kind, dueAt }: Deadline, now: string): string {
  const isPast = Date.parse(dueAt) < Date.parse(now);
  const [past, future] =
    kind === "RecordingRetention" ? ["Terminou", "Termina"] : ["Venceu", "Vence"];
  // Só a suspensão da cobrança é contada em horas; os demais prazos vão até o fim do dia.
  const date = kind === "ChargeSuspension" ? formatDateTime(dueAt) : formatDate(dueAt);
  return `${isPast ? past : future} ${relativeTo(dueAt, now)}, ${date}`;
}
