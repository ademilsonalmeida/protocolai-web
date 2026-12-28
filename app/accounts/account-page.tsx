import type { ReactNode } from "react";
import { type To, useSearchParams } from "react-router";

import { Brand } from "~/ui/brand";
import { ButtonLink } from "~/ui/button";

type AccountPageProps = {
  title: string;
  description: string;
  /** O outro caminho: quem está no cadastro pode entrar, e vice-versa. */
  alternative: { pathname: string; label: string };
  children: ReactNode;
};

/** Página estreita usada no cadastro e na entrada. */
export function AccountPage({ title, description, alternative, children }: AccountPageProps) {
  const [searchParams] = useSearchParams();
  // Mantém o endereço para onde voltar depois de entrar.
  const to: To = { pathname: alternative.pathname, search: searchParams.toString() };

  return (
    <>
      <div className="h-3 bg-band bubbles" />
      <main id="conteudo" tabIndex={-1} className="mx-auto max-w-md px-4 py-10">
        <title>{`${title} · Protocolaí`}</title>
        <div className="mb-8 text-center">
          <Brand to="/" className="text-2xl" />
          <h1 className="mt-8 text-2xl font-bold text-pen-strong">{title}</h1>
          <p className="mt-2 text-muted">{description}</p>
        </div>
        {children}
        <p className="my-5 flex items-center gap-3 text-sm text-muted before:h-px before:flex-1 before:bg-edge after:h-px after:flex-1 after:bg-edge">
          ou
        </p>
        <ButtonLink to={to} tone="secondary" className="w-full">
          {alternative.label}
        </ButtonLink>
      </main>
    </>
  );
}
