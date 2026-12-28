import {
  Clock,
  FileClock,
  type LucideIcon,
  MessageSquareReply,
  Mic,
  OctagonPause,
} from "lucide-react";
import type { ReactNode } from "react";

import { IconTile } from "~/ui/icon-tile";

import { DeadlineRuler } from "./deadline-ruler";
import { deadlineLabels, deadlineStatusLabel, describeDue } from "./labels";
import type { Deadline } from "./schemas";

const tones: Record<Deadline["status"], string> = {
  OnTrack: "bg-mint text-pen-strong",
  DueSoon: "bg-canary text-canary-ink",
  Overdue: "bg-stamp text-stamp-ink",
  Fulfilled: "bg-leaf text-leaf-ink",
  FulfilledLate: "bg-stamp text-stamp-ink",
};

// O fim da guarda de gravação não é um descumprimento da empresa.
const toneOf = ({ kind, status }: Deadline) =>
  tones[kind === "RecordingRetention" && status === "Overdue" ? "OnTrack" : status];

const icons: Record<Deadline["kind"], LucideIcon> = {
  ProviderResponse: MessageSquareReply,
  ChargeSuspension: OctagonPause,
  HistoryDelivery: FileClock,
  RecordingRetention: Mic,
};

type DeadlineCardProps = { deadline: Deadline; now: string; children?: ReactNode };

/** Um prazo legal com situação, vencimento e base legal. O conteúdo extra diz a que ele se refere. */
export function DeadlineCard({ deadline, now, children }: DeadlineCardProps) {
  const isPending = !deadline.status.startsWith("Fulfilled");

  return (
    <article className="flex h-full flex-col card p-4">
      <div className="mb-3 flex gap-3">
        <IconTile icon={icons[deadline.kind]} />
        <div className="min-w-0">
          <h3 className="text-lg leading-snug font-bold">{deadlineLabels[deadline.kind]}</h3>
          {children}
          <span
            className={`mt-2 inline-block rounded-md px-2 py-1 text-sm font-semibold ${toneOf(deadline)}`}
          >
            {deadlineStatusLabel(deadline)}
          </span>
        </div>
      </div>
      {isPending && <DeadlineRuler deadline={deadline} now={now} />}
      <div className="mt-auto border-t border-line pt-3 text-sm">
        {isPending && (
          <p className="mb-1 flex gap-2 font-semibold">
            <Clock className="mt-0.5 size-4 shrink-0 text-pen" />
            {describeDue(deadline, now)}
          </p>
        )}
        <p className="text-muted">{deadline.legalBasis}</p>
      </div>
    </article>
  );
}
