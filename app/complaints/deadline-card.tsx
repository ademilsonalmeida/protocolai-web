import type { ReactNode } from "react";

import { DeadlineRuler } from "./deadline-ruler";
import { deadlineLabels, deadlineStatusLabel, describeDue } from "./labels";
import type { Deadline } from "./schemas";

const tones: Record<Deadline["status"], string> = {
  OnTrack: "border border-edge text-ink",
  DueSoon: "bg-canary text-canary-ink",
  Overdue: "bg-stamp text-stamp-ink",
  Fulfilled: "bg-leaf text-leaf-ink",
  FulfilledLate: "bg-stamp text-stamp-ink",
};

// O fim da guarda de gravação não é um descumprimento da empresa.
const toneOf = ({ kind, status }: Deadline) =>
  tones[kind === "RecordingRetention" && status === "Overdue" ? "OnTrack" : status];

type DeadlineCardProps = { deadline: Deadline; now: string; children?: ReactNode };

/** Um prazo legal com situação, vencimento e base legal. O conteúdo extra diz a que ele se refere. */
export function DeadlineCard({ deadline, now, children }: DeadlineCardProps) {
  const isPending = !deadline.status.startsWith("Fulfilled");

  return (
    <article className="rounded-md border border-line bg-sheet p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <h3 className="text-lg font-bold">{deadlineLabels[deadline.kind]}</h3>
        <span className={`rounded-sm px-2 py-0.5 text-sm font-semibold ${toneOf(deadline)}`}>
          {deadlineStatusLabel(deadline)}
        </span>
      </div>
      {children && <div className="mt-1">{children}</div>}
      {isPending && (
        <>
          <p className="mt-2 mb-3">{describeDue(deadline, now)}</p>
          <DeadlineRuler deadline={deadline} now={now} />
        </>
      )}
      <p className="mt-2 text-sm text-muted">{deadline.legalBasis}</p>
    </article>
  );
}
