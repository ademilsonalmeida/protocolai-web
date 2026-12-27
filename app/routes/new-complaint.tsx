import { redirect } from "react-router";

import { ComplaintForm } from "~/complaints/complaint-form";
import { complaintSchema, newComplaintSchema } from "~/complaints/schemas";
import { readForm, submitForm } from "~/forms/submit-form.server";
import { apiContext } from "~/session/require-session.server";
import { sessionContext } from "~/session/session.server";
import { PageTitle } from "~/ui/page-title";

import type { Route } from "./+types/new-complaint";

export const loader = () => ({ newId: crypto.randomUUID() });

export async function action({ request, context }: Route.ActionArgs) {
  return submitForm(await readForm(request), newComplaintSchema, async (body) => {
    const { id } = await context
      .get(apiContext)
      .send("POST", "/complaints", complaintSchema.pick({ id: true }), { body });
    context.get(sessionContext).flash("notice", "Reclamação registrada.");
    return redirect(`/reclamacoes/${id}`);
  });
}

export default function NewComplaint({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <>
      <PageTitle>Registrar reclamação</PageTitle>
      <ComplaintForm failure={actionData} newId={loaderData.newId} />
    </>
  );
}
