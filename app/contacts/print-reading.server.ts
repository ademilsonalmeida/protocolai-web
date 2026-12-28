import { z } from "zod";

import type { Api } from "~/api/api.server";
import { channelSchema } from "~/complaints/schemas";
import { toLocalInput } from "~/dates";
import { missingMessages } from "~/forms/missing-messages";

const readingTimeout = 60_000;

export const printSchema = z.object({
  file: z.file().min(1, missingMessages.image),
  consent: z.literal("true", { error: missingMessages.consent }),
});

const extractionSchema = z.object({
  companyName: z.string().nullable(),
  protocolNumber: z.string().nullable(),
  occurredAt: z.iso.datetime({ offset: true }).nullable(),
  channel: channelSchema.nullable(),
  summary: z.string().nullable(),
});

/** Campos lidos do print, prontos para preencher o formulário. Nada é salvo. */
export async function readPrint(api: Api, print: File) {
  const body = new FormData();
  body.set("file", print);
  body.set("consent", "true");
  const options = { body, timeout: readingTimeout };
  const read = await api.send("POST", "/extractions", extractionSchema, options);

  return {
    companyName: read.companyName,
    channel: read.channel ?? undefined,
    occurredAt: read.occurredAt ? toLocalInput(read.occurredAt) : undefined,
    protocolNumber: read.protocolNumber ?? undefined,
    notes: read.summary ?? undefined,
  };
}

export type Suggestion = Awaited<ReturnType<typeof readPrint>>;
