import { statusLabels } from "./labels";
import type { Status } from "./schemas";

const tones: Record<Status, string> = {
  Open: "bg-canary text-canary-ink",
  Answered: "bg-mint text-pen-strong",
  Resolved: "bg-leaf text-leaf-ink",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-block rounded-md px-2 py-1 text-sm font-semibold ${tones[status]}`}>
      {statusLabels[status]}
    </span>
  );
}
