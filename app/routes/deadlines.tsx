import { CalendarCheck } from "lucide-react";
import { Link } from "react-router";

import { DeadlineCard } from "~/complaints/deadline-card";
import { upcomingDeadlinesSchema } from "~/complaints/schemas";
import { apiContext } from "~/session/require-session.server";
import { ButtonLink } from "~/ui/button";
import { EmptyState } from "~/ui/empty-state";
import { FilterLinks } from "~/ui/filter-links";
import { PageTitle } from "~/ui/page-title";

import type { Route } from "./+types/deadlines";

const windows = { "7": "7 dias", "30": "30 dias", "90": "90 dias" };
const defaultWindow = "30";

export async function loader({ url, context }: Route.LoaderArgs) {
  const requested = url.searchParams.get("dias") ?? defaultWindow;
  const days = requested in windows ? requested : defaultWindow;
  const deadlines = await context
    .get(apiContext)
    .read(`/deadlines?withinDays=${days}`, upcomingDeadlinesSchema);
  return { days, now: new Date().toISOString(), deadlines };
}

type Upcoming = Route.ComponentProps["loaderData"]["deadlines"];

export default function Deadlines({ loaderData: { days, now, deadlines } }: Route.ComponentProps) {
  const overdue = deadlines.filter(({ deadline }) => deadline.status === "Overdue");
  const upcoming = deadlines.filter(({ deadline }) => deadline.status !== "Overdue");

  return (
    <>
      <PageTitle actions={<ButtonLink to="/reclamacoes/nova">Registrar reclamação</ButtonLink>}>
        Prazos
      </PageTitle>
      <FilterLinks label="Período" name="dias" options={windows} current={days} />
      {deadlines.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={CalendarCheck}>
            Nenhum prazo vencido ou a vencer em {days} dias. Eles aparecem aqui quando você registra
            uma reclamação coberta pelo decreto do SAC.
          </EmptyState>
        </div>
      ) : (
        <div className="mt-6 grid gap-8">
          <DeadlineGroup title="Vencidos" deadlines={overdue} now={now} />
          <DeadlineGroup title="A vencer" deadlines={upcoming} now={now} />
        </div>
      )}
    </>
  );
}

type DeadlineGroupProps = { title: string; deadlines: Upcoming; now: string };

function DeadlineGroup({ title, deadlines, now }: DeadlineGroupProps) {
  if (deadlines.length === 0) {
    return null;
  }

  return (
    <section>
      <h2 className="mb-3 text-lg font-bold">
        {title} ({deadlines.length})
      </h2>
      <ul className="grid gap-4 md:grid-cols-2">
        {deadlines.map(({ complaintId, companyName, subject, deadline }) => (
          <li key={`${complaintId}-${deadline.kind}-${deadline.contactId}`}>
            <DeadlineCard deadline={deadline} now={now}>
              <p className="wrap-anywhere">
                <Link to={`/reclamacoes/${complaintId}`} className="link">
                  {companyName}
                </Link>
                : {subject}
              </p>
            </DeadlineCard>
          </li>
        ))}
      </ul>
    </section>
  );
}
