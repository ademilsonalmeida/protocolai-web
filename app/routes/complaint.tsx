import { redirect } from "react-router";

import { applyChange, changeSchema } from "~/complaints/changes.server";
import { ComplaintActions } from "~/complaints/complaint-actions";
import { DeadlineCard } from "~/complaints/deadline-card";
import { categoryLabels, sectorLabels } from "~/complaints/labels";
import { type Complaint, complaintSchema } from "~/complaints/schemas";
import { StatusBadge } from "~/complaints/status-badge";
import { ContactList } from "~/contacts/contact-list";
import { formatDateTime } from "~/dates";
import { EvidenceList } from "~/evidences/evidence-list";
import { readForm, submitForm } from "~/forms/submit-form.server";
import { requireId } from "~/http/require-id.server";
import { apiContext } from "~/session/require-session.server";
import { sessionContext } from "~/session/session.server";
import { ButtonLink } from "~/ui/button";
import { PageTitle } from "~/ui/page-title";

import type { Route } from "./+types/complaint";

export async function loader({ params, context }: Route.LoaderArgs) {
  const path = `/complaints/${requireId(params.id)}`;
  const complaint = await context.get(apiContext).read(path, complaintSchema);
  return { complaint, now: new Date().toISOString() };
}

export async function action({ request, params, context }: Route.ActionArgs) {
  const id = requireId(params.id);
  return submitForm(await readForm(request), changeSchema, async (change) => {
    const notice = await applyChange(context.get(apiContext), id, change);
    context.get(sessionContext).flash("notice", notice);
    return redirect(change.intent === "excluir" ? "/reclamacoes" : `/reclamacoes/${id}`);
  });
}

export default function ComplaintPage({ loaderData, actionData }: Route.ComponentProps) {
  const { complaint, now } = loaderData;

  return (
    <>
      <PageTitle
        actions={
          complaint.status !== "Resolved" && (
            <ButtonLink tone="secondary" to={`/reclamacoes/${complaint.id}/editar`}>
              Editar
            </ButtonLink>
          )
        }
      >
        {complaint.subject}
      </PageTitle>
      {/* A chave recolhe e limpa os formulários depois de cada mudança salva. */}
      <div key={complaint.updatedAt} className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="grid min-w-0 content-start gap-8">
          <Summary complaint={complaint} />
          <Deadlines complaint={complaint} now={now} />
          <ContactList complaint={complaint} failure={actionData} />
          <EvidenceList complaint={complaint} failure={actionData} />
        </div>
        <ComplaintActions complaint={complaint} failure={actionData} />
      </div>
    </>
  );
}

function Summary({ complaint }: { complaint: Complaint }) {
  const facts = [
    ["Empresa", complaint.companyName],
    ["Setor", sectorLabels[complaint.sector]],
    ["Tipo", categoryLabels[complaint.category]],
    ["Reclamação feita em", formatDateTime(complaint.registeredAt)],
    ["Resposta em", complaint.answeredAt && formatDateTime(complaint.answeredAt)],
    ["Resposta da empresa", complaint.answerSummary],
    [
      "Cobrança suspensa em",
      complaint.chargeSuspendedAt && formatDateTime(complaint.chargeSuspendedAt),
    ],
    [
      "Histórico pedido em",
      complaint.historyRequestedAt && formatDateTime(complaint.historyRequestedAt),
    ],
    [
      "Histórico recebido em",
      complaint.historyReceivedAt && formatDateTime(complaint.historyReceivedAt),
    ],
    ["Resolvida em", complaint.resolvedAt && formatDateTime(complaint.resolvedAt)],
  ];

  return (
    <section aria-label="Resumo" className="card p-4 sm:p-5">
      <StatusBadge status={complaint.status} />
      <p className="mt-4 max-w-prose wrap-anywhere whitespace-pre-line">{complaint.description}</p>
      <dl className="mt-4 grid gap-x-8 gap-y-2 border-t border-line pt-4 sm:grid-cols-[auto_1fr]">
        {facts.map(
          ([name, value]) =>
            value && (
              <div key={name} className="sm:contents">
                <dt className="text-muted">{name}</dt>
                <dd className="wrap-anywhere whitespace-pre-line">{value}</dd>
              </div>
            ),
        )}
      </dl>
    </section>
  );
}

function Deadlines({ complaint, now }: { complaint: Complaint; now: string }) {
  const contactDate = (contactId: string | null) =>
    complaint.contacts.find((contact) => contact.id === contactId)?.occurredAt;

  return (
    <section>
      <h2 className="mb-3 text-lg font-bold">Prazos</h2>
      {complaint.isCoveredByDecree ? (
        <ul className="grid gap-4">
          {complaint.deadlines.map((deadline) => {
            const contactedAt = contactDate(deadline.contactId);
            return (
              <li key={`${deadline.kind}-${deadline.contactId}`}>
                <DeadlineCard deadline={deadline} now={now}>
                  {contactedAt && <p>Contato de {formatDateTime(contactedAt)}</p>}
                </DeadlineCard>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="max-w-prose text-muted">
          O decreto do SAC não cobre o setor ou a data desta reclamação, por isso não há prazo legal
          calculado. O registro e o dossiê funcionam normalmente.
        </p>
      )}
    </section>
  );
}
