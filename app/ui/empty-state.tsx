import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type EmptyStateProps = { icon: LucideIcon; children: ReactNode };

/** O que dizer quando ainda não há conteúdo. */
export function EmptyState({ icon: Icon, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 card px-6 py-8 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-mint text-pen">
        <Icon className="size-8" />
      </span>
      <p className="max-w-prose text-muted">{children}</p>
    </div>
  );
}
