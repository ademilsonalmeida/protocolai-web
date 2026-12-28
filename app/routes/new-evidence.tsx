import { TextQuote } from "lucide-react";
import { redirect } from "react-router";
import { z } from "zod";

import { optionalText } from "~/complaints/schemas";
import { ApiForm } from "~/forms/api-form";
import { TextField } from "~/forms/fields";
import { FileField } from "~/forms/file-field";
import { missingMessages } from "~/forms/missing-messages";
import { submitUpload } from "~/forms/submit-form.server";
import { requireId } from "~/http/require-id.server";
import { apiContext } from "~/session/require-session.server";
import { sessionContext } from "~/session/session.server";
import { SubmitButton } from "~/ui/button";
import { PageTitle } from "~/ui/page-title";

import type { Route } from "./+types/new-evidence";

const maxMegabytes = 10;
const uploadTimeout = 60_000;

const evidenceSchema = z.object({
  file: z.file().min(1, missingMessages.file),
  description: optionalText(500),
});

export const loader = ({ params }: Route.LoaderArgs) => {
  requireId(params.id);
  return null;
};

export async function action({ request, params, context }: Route.ActionArgs) {
  const id = requireId(params.id);
  return submitUpload(request, maxMegabytes, evidenceSchema, async ({ file, description }) => {
    const body = new FormData();
    body.set("file", file);
    body.set("description", description);
    await context
      .get(apiContext)
      .run("POST", `/complaints/${id}/evidences`, { body, timeout: uploadTimeout });
    context.get(sessionContext).flash("notice", "Prova anexada.");
    return redirect(`/reclamacoes/${id}`);
  });
}

export default function NewEvidence({ actionData }: Route.ComponentProps) {
  return (
    <>
      <PageTitle>Anexar prova</PageTitle>
      <ApiForm failure={actionData} encType="multipart/form-data" className="max-w-2xl">
        <FileField
          name="file"
          label="Arquivo"
          hint={`PNG, JPEG, WebP, PDF, MP3, M4A ou OGG de até ${maxMegabytes} MB.`}
          accept=".png,.jpg,.jpeg,.webp,.pdf,.mp3,.m4a,.ogg"
          missing={missingMessages.file}
        />
        <TextField
          icon={TextQuote}
          name="description"
          label="Descrição (opcional)"
          hint="Exemplo: fatura de outubro com a cobrança repetida."
          maxLength={500}
        />
        <SubmitButton pendingLabel="Enviando…" className="justify-self-start">
          Anexar prova
        </SubmitButton>
      </ApiForm>
    </>
  );
}
