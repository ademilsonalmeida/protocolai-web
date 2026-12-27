import type { ReactNode } from "react";

/** Título da página e da aba, com ações opcionais ao lado. */
export function PageTitle({ children, actions }: { children: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <title>{`${children} · Protocolaí`}</title>
      <h1 className="text-3xl font-bold wrap-anywhere">{children}</h1>
      {actions}
    </div>
  );
}
