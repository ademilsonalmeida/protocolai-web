import { statusLabels } from "./labels";
import type { Status } from "./schemas";

const tones: Record<Status, string> = {
  Open: "bg-canary text-canary-ink",
  Answered: "border border-edge",
  Resolved: "bg-leaf text-leaf-ink",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-block rounded-sm px-2 py-0.5 text-sm font-semibold ${tones[status]}`}>
      {statusLabels[status]}
    </span>
  );
}
