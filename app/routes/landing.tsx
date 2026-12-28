import { FileClock, type LucideIcon, MessageSquareReply, Mic, OctagonPause } from "lucide-react";

import { redirectSignedIn } from "~/session/session.server";
import { Brand } from "~/ui/brand";
import { ButtonLink } from "~/ui/button";
import { IconTile } from "~/ui/icon-tile";

import type { Route } from "./+types/landing";

export const middleware: Route.MiddlewareFunction[] = [redirectSignedIn];

// Sem um loader, a navegação no cliente não passaria pelo middleware.
export const loader = () => null;

const deadlines: { fact: string; limit: string; icon: LucideIcon }[] = [
  { fact: "Resposta à reclamação", limit: "7 dias", icon: MessageSquareReply },
  { fact: "Suspensão de cobrança contestada", limit: "48 horas", icon: OctagonPause },
  { fact: "Envio do histórico do atendimento", limit: "5 dias úteis", icon: FileClock },
  { fact: "Guarda da gravação", limit: "90 dias", icon: Mic },
];

export default function Landing() {
  return (
    <>
      <title>Protocolaí: prazos e provas das suas reclamações</title>
      <meta
        name="description"
        content="Guarde protocolos de atendimento, acompanhe os prazos do SAC e reúna as provas em um PDF."
      />
      <main id="conteudo" tabIndex={-1} className="pb-16">
        <div className="bg-band bubbles pb-32 text-on-band md:pb-28">
          <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4">
            <Brand to="/" className="focus-visible:outline-on-band" />
            <ButtonLink to="/entrar" tone="band">
              Entrar
            </ButtonLink>
          </header>
          <Introduction />
        </div>
        <SampleSlip />
        <DeadlineTiles />
      </main>
    </>
  );
}

function Introduction() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 text-center md:pt-14">
      <h1 className="text-3xl leading-tight font-bold md:text-5xl">
        A empresa tem prazo. Você tem o protocolo.
      </h1>
      <p className="mx-auto mt-5 max-w-prose text-lg">
        Registre cada atendimento, veja quando o prazo do SAC vence e baixe um PDF com a linha do
        tempo e as provas.
      </p>
      <ButtonLink to="/cadastro" tone="inverse" className="mt-8 px-8">
        Criar conta
      </ButtonLink>
    </div>
  );
}

function SampleSlip() {
  return (
    <figure className="mx-auto -mt-20 max-w-xl px-4">
      <div className="card p-5">
        <figcaption className="text-sm text-muted">Exemplo de registro</figcaption>
        <div className="mt-2 flex gap-3">
          <IconTile icon={MessageSquareReply} />
          <div className="min-w-0">
            <p className="font-mono text-2xl font-semibold tracking-wide">2026 0847 1530</p>
            <p>Cobrança em dobro na fatura</p>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t border-line pt-4">
          <dt className="text-muted">Contato</dt>
          <dd>Telefone, 9 de novembro, 14:20</dd>
          <dt className="text-muted">Prazo</dt>
          <dd>
            <span className="inline-block rounded-md bg-stamp px-2 py-1 text-sm font-semibold text-stamp-ink">
              Vencido em 16 de novembro
            </span>
          </dd>
          <dt className="text-muted">Base legal</dt>
          <dd>Decreto 13.135/2026, art. 21</dd>
        </dl>
      </div>
    </figure>
  );
}

function DeadlineTiles() {
  return (
    <section className="mx-auto mt-14 max-w-5xl px-4">
      <h2 className="text-2xl font-bold text-pen-strong">Prazos que o Protocolaí acompanha</h2>
      <p className="mt-2 max-w-prose text-muted">
        Valem para serviços regulados, bancos e pagamentos digitais, conforme o Decreto 13.135/2026.
        Fatos anteriores seguem o decreto da época.
      </p>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        {deadlines.map(({ fact, limit, icon: Icon }) => (
          <div
            key={fact}
            className="relative flex flex-col-reverse rounded-lg border border-line bg-mint py-4 pr-4 pl-16"
          >
            <dt>
              <Icon className="absolute top-1/2 left-4 size-8 -translate-y-1/2 text-pen" />
              {fact}
            </dt>
            <dd className="text-xl font-bold text-pen-strong">{limit}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 max-w-prose text-sm text-muted">
        O Protocolaí organiza informações. Ele não presta orientação jurídica nem redige petições.
      </p>
    </section>
  );
}
