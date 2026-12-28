import { z } from "zod";

import { fromLocalInput, isLocalInput } from "~/dates";
import { missingMessages } from "~/forms/missing-messages";

const instant = z.iso.datetime({ offset: true });

export const sectorSchema = z.enum(["FederallyRegulated", "DigitalFinancialService", "Other"], {
  error: missingMessages.sector,
});
export const categorySchema = z.enum(
  ["General", "UndueCharge", "UnsolicitedService", "Cancellation"],
  { error: missingMessages.category },
);
export const statusSchema = z.enum(["Open", "Answered", "Resolved"]);
export const channelSchema = z.enum(["Phone", "Chat", "Messaging", "Email", "InPerson"], {
  error: missingMessages.channel,
});

const deadlineSchema = z.object({
  kind: z.enum(["ProviderResponse", "ChargeSuspension", "HistoryDelivery", "RecordingRetention"]),
  legalBasis: z.string(),
  startsAt: instant,
  dueAt: instant,
  status: z.enum(["OnTrack", "DueSoon", "Overdue", "Fulfilled", "FulfilledLate"]),
  contactId: z.string().nullable(),
});

const contactSchema = z.object({
  id: z.string(),
  channel: channelSchema,
  occurredAt: instant,
  protocolNumber: z.string().nullable(),
  attendantName: z.string().nullable(),
  notes: z.string().nullable(),
  recordingRequestedAt: instant.nullable(),
});

const evidenceSchema = z.object({
  id: z.string(),
  fileName: z.string(),
  sizeInBytes: z.number(),
  sha256: z.string(),
  description: z.string().nullable(),
  uploadedAt: instant,
});

export const complaintSchema = z.object({
  id: z.string(),
  companyName: z.string(),
  sector: sectorSchema,
  category: categorySchema,
  subject: z.string(),
  description: z.string(),
  status: statusSchema,
  registeredAt: instant,
  answeredAt: instant.nullable(),
  answerSummary: z.string().nullable(),
  chargeSuspendedAt: instant.nullable(),
  historyRequestedAt: instant.nullable(),
  historyReceivedAt: instant.nullable(),
  resolvedAt: instant.nullable(),
  updatedAt: instant,
  isCoveredByDecree: z.boolean(),
  deadlines: z.array(deadlineSchema),
  contacts: z.array(contactSchema),
  evidences: z.array(evidenceSchema),
});

export const complaintPageSchema = z.object({
  items: z.array(
    complaintSchema
      .pick({ id: true, companyName: true, subject: true, status: true, registeredAt: true })
      .extend({ nextDeadline: deadlineSchema.nullable() }),
  ),
  pageNumber: z.number(),
  pageSize: z.number(),
  totalItems: z.number(),
});

export const upcomingDeadlinesSchema = z.array(
  z.object({
    complaintId: z.string(),
    companyName: z.string(),
    subject: z.string(),
    deadline: deadlineSchema,
  }),
);

export type Sector = z.infer<typeof sectorSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Status = z.infer<typeof statusSchema>;
export type Channel = z.infer<typeof channelSchema>;
export type Deadline = z.infer<typeof deadlineSchema>;
export type Contact = z.infer<typeof contactSchema>;
export type Evidence = z.infer<typeof evidenceSchema>;
export type Complaint = z.infer<typeof complaintSchema>;

/** Data digitada no horário de Brasília, convertida para o formato que a API exige. */
export const typedDate = z
  .string()
  .refine(isLocalInput, missingMessages.date)
  .transform(fromLocalInput);

/** Texto obrigatório. O navegador envia quebras de linha com dois caracteres; a API conta um. */
export const requiredText = (max: number, message: string) =>
  z
    .string()
    .transform((text) => text.replaceAll("\r\n", "\n").trim())
    .pipe(z.string().min(1, message).max(max, `Use até ${max} caracteres.`));

export const optionalText = (max: number) =>
  z
    .string()
    .default("")
    .transform((text) => text.replaceAll("\r\n", "\n").trim())
    .pipe(z.string().max(max, `Use até ${max} caracteres.`));

const complaintFields = {
  companyName: requiredText(160, missingMessages.companyName),
  sector: sectorSchema,
  category: categorySchema,
  subject: requiredText(160, missingMessages.subject),
  description: requiredText(8000, missingMessages.description),
  registeredAt: typedDate,
};

export const editedComplaintSchema = z.object(complaintFields);
export const newComplaintSchema = z.object({ id: z.guid(), ...complaintFields });
