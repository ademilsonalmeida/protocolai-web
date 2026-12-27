import type { Complaint, Deadline } from "~/complaints/schemas";

export const now = "2026-11-12T12:00:00-03:00";

export const deadlineWith = (changes: Partial<Deadline> = {}): Deadline => ({
  kind: "ProviderResponse",
  legalBasis: "Decreto 13.135/2026, art. 21",
  startsAt: "2026-11-09T12:00:00-03:00",
  dueAt: "2026-11-16T23:59:59-03:00",
  status: "OnTrack",
  contactId: null,
  ...changes,
});

export const complaintWith = (changes: Partial<Complaint> = {}): Complaint => ({
  id: "0193a1b2-0000-7000-8000-000000000001",
  companyName: "Operadora Exemplo",
  sector: "FederallyRegulated",
  category: "UndueCharge",
  subject: "Cobrança em dobro",
  description: "A fatura foi cobrada duas vezes.",
  status: "Open",
  registeredAt: "2026-11-09T12:00:00-03:00",
  answeredAt: null,
  answerSummary: null,
  chargeSuspendedAt: null,
  historyRequestedAt: null,
  historyReceivedAt: null,
  resolvedAt: null,
  updatedAt: "2026-11-09T12:00:00-03:00",
  isCoveredByDecree: true,
  deadlines: [deadlineWith()],
  contacts: [],
  evidences: [],
  ...changes,
});
