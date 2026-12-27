import { Form, NavLink, Outlet } from "react-router";

import { requireSession } from "~/session/require-session.server";
import { homePath } from "~/session/return-path";
import { sessionContext } from "~/session/session.server";
import { Brand } from "~/ui/brand";
import { Button } from "~/ui/button";
import { Notice } from "~/ui/notice";

import type { Route } from "./+types/app-layout";

const sections = [
  { to: "/prazos", label: "Prazos" },
  { to: "/reclamacoes", label: "Reclamações" },
  { to: "/conta", label: "Conta" },
];

export const middleware: Route.MiddlewareFunction[] = [requireSession];

export const loader = ({ context }: Route.LoaderArgs) => ({
  notice: context.get(sessionContext).get("notice"),
});

// Toda navegação passa pelo servidor: a sessão é conferida e o aviso anterior sai da tela.
export const shouldRevalidate = () => true;

export default function AppLayout({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <header className="border-b border-line bg-sheet">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3">
          <Brand to={homePath} />
          <nav
            aria-label="Principal"
            className="order-last flex w-full gap-x-5 sm:order-none sm:w-auto sm:flex-1"
          >
            {sections.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className="border-b-3 border-transparent py-2 hover:text-pen aria-[current=page]:border-pen aria-[current=page]:font-semibold"
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <Form method="post" action="/sair" className="ml-auto">
            <Button type="submit" tone="secondary">
              Sair
            </Button>
          </Form>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-8">
        {loaderData.notice && (
          <div className="mb-6">
            <Notice tone="success">{loaderData.notice}</Notice>
          </div>
        )}
        <Outlet />
      </main>
    </>
  );
}
