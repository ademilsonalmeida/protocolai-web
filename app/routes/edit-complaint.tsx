import { redirect } from "react-router";

import { ComplaintForm } from "~/complaints/complaint-form";
import { complaintSchema, editedComplaintSchema } from "~/complaints/schemas";
import { readForm, submitForm } from "~/forms/submit-form.server";
import { requireId } from "~/http/require-id.server";
import { apiContext } from "~/session/require-session.server";
import { sessionContext } from "~/session/session.server";
import { PageTitle } from "~/ui/page-title";

import type { Route } from "./+types/edit-complaint";

export const loader = ({ params, context }: Route.LoaderArgs) =>
  context.get(apiContext).read(`/complaints/${requireId(params.id)}`, complaintSchema);

export async function action({ request, params, context }: Route.ActionArgs) {
  const id = requireId(params.id);
  return submitForm(await readForm(request), editedComplaintSchema, async (body) => {
    await context.get(apiContext).run("PUT", `/complaints/${id}`, { body });
    context.get(sessionContext).flash("notice", "Alterações salvas.");
    return redirect(`/reclamacoes/${id}`);
  });
}

export default function EditComplaint({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <>
      <PageTitle>Editar reclamação</PageTitle>
      <ComplaintForm failure={actionData} complaint={loaderData} />
    </>
  );
}
