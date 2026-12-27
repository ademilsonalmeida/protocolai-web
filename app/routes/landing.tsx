import { redirectSignedIn } from "~/session/session.server";
import { Brand } from "~/ui/brand";
import { ButtonLink } from "~/ui/button";

import type { Route } from "./+types/landing";

export const middleware: Route.MiddlewareFunction[] = [redirectSignedIn];

// Sem um loader, a navegação no cliente não passaria pelo middleware.
export const loader = () => null;

const deadlines = [
  { fact: "Resposta à reclamação", limit: "7 dias" },
  { fact: "Suspensão de cobrança contestada", limit: "48 horas" },
  { fact: "Envio do histórico do atendimento", limit: "5 dias úteis" },
  { fact: "Guarda da gravação", limit: "90 dias" },
];

export default function Landing() {
  return (
    <>
      <title>Protocolaí: prazos e provas das suas reclamações</title>
      <meta
        name="description"
        content="Guarde protocolos de atendimento, acompanhe os prazos do SAC e reúna as provas em um PDF."
      />
      <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-5">
        <Brand to="/" />
        <ButtonLink to="/entrar" tone="secondary">
          Entrar
        </ButtonLink>
      </header>
      <main id="conteudo" tabIndex={-1} className="mx-auto max-w-5xl px-4 pt-10 pb-20 md:pt-16">
        <div className="grid items-start gap-12 md:grid-cols-[1.1fr_1fr]">
          <Introduction />
          <SampleSlip />
        </div>
        <DeadlineTable />
      </main>
    </>
  );
}

function Introduction() {
  return (
    <div>
      <h1 className="text-4xl leading-tight font-bold md:text-5xl">
        A empresa tem prazo. Você tem o protocolo.
      </h1>
      <p className="mt-5 max-w-prose text-lg text-muted">
        Registre cada atendimento, veja quando o prazo do SAC vence e baixe um PDF com a linha do
        tempo e as provas.
      </p>
      <ButtonLink to="/cadastro" className="mt-8">
        Criar conta
      </ButtonLink>
    </div>
  );
}

function SampleSlip() {
  return (
    <figure className="rounded-md border border-line bg-sheet">
      <figcaption className="px-5 pt-4 text-sm text-muted">Exemplo de registro</figcaption>
      <div className="px-5 pt-1 pb-4">
        <p className="font-mono text-2xl font-semibold tracking-wide">2026 0847 1530</p>
        <p className="mt-1">Cobrança em dobro na fatura</p>
      </div>
      <div className="perforation" />
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 px-5 py-4">
        <dt className="text-muted">Contato</dt>
        <dd>Telefone, 9 de novembro, 14:20</dd>
        <dt className="text-muted">Prazo</dt>
        <dd>
          <span className="rounded-sm bg-stamp px-2 py-0.5 font-semibold text-stamp-ink">
            Vencido em 16 de novembro
          </span>
        </dd>
        <dt className="text-muted">Base legal</dt>
        <dd>Decreto 13.135/2026, art. 21</dd>
      </dl>
    </figure>
  );
}

function DeadlineTable() {
  return (
    <section className="mt-20 border-t border-line pt-10">
      <h2 className="text-2xl font-bold">Prazos que o Protocolaí acompanha</h2>
      <p className="mt-2 max-w-prose text-muted">
        Valem para serviços regulados, bancos e pagamentos digitais, conforme o Decreto 13.135/2026.
        Fatos anteriores seguem o decreto da época.
      </p>
      <dl className="mt-6 max-w-xl">
        {deadlines.map(({ fact, limit }) => (
          <div key={fact} className="flex justify-between gap-6 border-b border-line py-3">
            <dt>{fact}</dt>
            <dd className="font-semibold whitespace-nowrap">{limit}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 max-w-prose text-sm text-muted">
        O Protocolaí organiza informações. Ele não presta orientação jurídica nem redige petições.
      </p>
    </section>
  );
}
