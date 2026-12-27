import { redirect } from "react-router";
import { z } from "zod";

import { channelSchema, optionalText, typedDate } from "~/complaints/schemas";
import { ContactForms, maxPrintMegabytes } from "~/contacts/contact-forms";
import { printSchema, readPrint } from "~/contacts/print-reading.server";
import { readForm, submitForm, submitUpload } from "~/forms/submit-form.server";
import { requireId } from "~/http/require-id.server";
import { apiContext } from "~/session/require-session.server";
import { sessionContext } from "~/session/session.server";
import { PageTitle } from "~/ui/page-title";

import type { Route } from "./+types/new-contact";

const contactSchema = z.object({
  id: z.guid(),
  channel: channelSchema,
  occurredAt: typedDate,
  protocolNumber: optionalText(60),
  attendantName: optionalText(120),
  notes: optionalText(4000),
});

export function loader({ params }: Route.LoaderArgs) {
  requireId(params.id);
  return { newId: crypto.randomUUID() };
}

export async function action({ request, params, context }: Route.ActionArgs) {
  const api = context.get(apiContext);
  if (request.headers.get("Content-Type")?.startsWith("multipart/form-data")) {
    return submitUpload(request, maxPrintMegabytes, printSchema, async ({ file }) => ({
      suggestion: await readPrint(api, file),
    }));
  }

  const complaintId = requireId(params.id);
  return submitForm(await readForm(request), contactSchema, async (body) => {
    await api.run("POST", `/complaints/${complaintId}/contacts`, { body });
    context.get(sessionContext).flash("notice", "Contato registrado.");
    return redirect(`/reclamacoes/${complaintId}`);
  });
}

export default function NewContact({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <>
      <PageTitle>Registrar contato</PageTitle>
      <ContactForms newId={loaderData.newId} result={actionData} />
    </>
  );
}
