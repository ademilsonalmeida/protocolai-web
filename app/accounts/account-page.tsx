import type { ReactNode } from "react";

import { Brand } from "~/ui/brand";

/** Página estreita usada no cadastro e na entrada. */
export function AccountPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main id="conteudo" tabIndex={-1} className="mx-auto max-w-md px-4 py-10">
      <title>{`${title} · Protocolaí`}</title>
      <Brand to="/" />
      <div className="mt-8 rounded-md border border-line bg-sheet p-6">
        <h1 className="mb-6 text-2xl font-bold">{title}</h1>
        {children}
      </div>
    </main>
  );
}
