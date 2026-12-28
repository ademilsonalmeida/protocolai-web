import { Clock, ReceiptText } from "lucide-react";
import { Link } from "react-router";

import { deadlineLabels, describeDue } from "~/complaints/labels";
import { complaintPageSchema, statusSchema } from "~/complaints/schemas";
import { StatusBadge } from "~/complaints/status-badge";
import { formatDate } from "~/dates";
import { apiContext } from "~/session/require-session.server";
import { ButtonLink } from "~/ui/button";
import { EmptyState } from "~/ui/empty-state";
import { FilterLinks } from "~/ui/filter-links";
import { InitialTile } from "~/ui/icon-tile";
import { PageTitle } from "~/ui/page-title";

import type { Route } from "./+types/complaints";

const filters = {
  "": "Todas",
  Open: "Sem resposta",
  Answered: "Respondidas",
  Resolved: "Resolvidas",
};

export async function loader({ url, context }: Route.LoaderArgs) {
  const status = statusSchema.safeParse(url.searchParams.get("situacao")).data ?? "";
  const page = /^[1-9]\d{0,3}$/.exec(url.searchParams.get("pagina") ?? "")?.[0] ?? "1";
  const search = new URLSearchParams({ page, pageSize: "20", ...(status && { status }) });
  const complaints = await context
    .get(apiContext)
    .read(`/complaints?${search.toString()}`, complaintPageSchema);
  return { status, now: new Date().toISOString(), complaints };
}

type ComplaintPage = Route.ComponentProps["loaderData"]["complaints"];

export default function Complaints({
  loaderData: { status, now, complaints },
}: Route.ComponentProps) {
  return (
    <>
      <PageTitle actions={<ButtonLink to="/reclamacoes/nova">Registrar reclamação</ButtonLink>}>
        Reclamações
      </PageTitle>
      <FilterLinks label="Situação" name="situacao" options={filters} current={status} />
      {complaints.items.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={ReceiptText}>
            {status
              ? "Nenhuma reclamação nesta situação."
              : "Você ainda não registrou reclamações."}
          </EmptyState>
        </div>
      ) : (
        <ComplaintList items={complaints.items} now={now} />
      )}
      <Pagination complaints={complaints} status={status} />
    </>
  );
}

function ComplaintList({ items, now }: { items: ComplaintPage["items"]; now: string }) {
  return (
    <ul className="mt-6 grid gap-4 md:grid-cols-2">
      {items.map((complaint) => (
        <li key={complaint.id} className="flex flex-col card p-4">
          <div className="mb-3 flex gap-3">
            <InitialTile name={complaint.companyName} />
            <div className="min-w-0 wrap-anywhere">
              <Link to={`/reclamacoes/${complaint.id}`} className="text-lg link">
                {complaint.companyName}
              </Link>
              <p className="mb-2">{complaint.subject}</p>
              <StatusBadge status={complaint.status} />
            </div>
          </div>
          <p className="mt-auto flex gap-2 border-t border-line pt-3 text-sm text-muted">
            <Clock className="mt-0.5 size-4 shrink-0" />
            <span>
              Registrada em {formatDate(complaint.registeredAt)}
              {complaint.nextDeadline &&
                `. ${deadlineLabels[complaint.nextDeadline.kind]}: ${describeDue(complaint.nextDeadline, now).toLowerCase()}`}
            </span>
          </p>
        </li>
      ))}
    </ul>
  );
}

function Pagination({ complaints, status }: { complaints: ComplaintPage; status: string }) {
  const { pageNumber, pageSize, totalItems } = complaints;
  const lastPage = Math.max(1, Math.ceil(totalItems / pageSize));
  const linkTo = (page: number) =>
    `?${new URLSearchParams({ ...(status && { situacao: status }), pagina: String(page) }).toString()}`;

  if (lastPage === 1 && pageNumber === 1) {
    return null;
  }

  return (
    <nav aria-label="Páginas" className="mt-6 flex items-center gap-4">
      {pageNumber > 1 && (
        <ButtonLink tone="secondary" to={linkTo(Math.min(pageNumber - 1, lastPage))}>
          Anterior
        </ButtonLink>
      )}
      <span>
        Página {pageNumber} de {lastPage}
      </span>
      {pageNumber < lastPage && (
        <ButtonLink tone="secondary" to={linkTo(pageNumber + 1)}>
          Próxima
        </ButtonLink>
      )}
    </nav>
  );
}
