import { TriangleAlert } from "lucide-react";
import { isRouteErrorResponse } from "react-router";

import { ButtonLink } from "./button";

type Problem = { title: string; detail: string; canRetry: boolean };

const problems: Record<number, Problem> = {
  404: {
    title: "Página não encontrada",
    detail: "O endereço está errado ou o registro foi excluído.",
    canRetry: false,
  },
  503: {
    title: "Serviço fora do ar",
    detail: "Não conseguimos falar com o servidor do Protocolaí. Seus dados continuam guardados.",
    canRetry: true,
  },
};

const unexpected: Problem = {
  title: "Algo deu errado",
  detail: "O erro foi registrado. Tente de novo em alguns instantes.",
  canRetry: true,
};

export function ErrorPage({ error }: { error: unknown }) {
  const problem = (isRouteErrorResponse(error) && problems[error.status]) || unexpected;

  return (
    <main id="conteudo" tabIndex={-1} className="mx-auto max-w-xl px-4 py-20 text-center">
      <title>{`${problem.title} · Protocolaí`}</title>
      <span className="mx-auto mb-6 grid size-20 place-items-center rounded-full bg-mint text-pen">
        <TriangleAlert className="size-10" />
      </span>
      <h1 className="text-2xl font-bold text-pen-strong">{problem.title}</h1>
      <p className="mt-3 text-lg text-muted">{problem.detail}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {/* Recarrega o documento inteiro: a navegação no cliente manteria o erro. */}
        {problem.canRetry && (
          <ButtonLink to="" reloadDocument>
            Tentar de novo
          </ButtonLink>
        )}
        <ButtonLink to="/" reloadDocument tone={problem.canRetry ? "secondary" : "primary"}>
          Ir para o início
        </ButtonLink>
      </div>
    </main>
  );
}
