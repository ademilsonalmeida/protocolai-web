import { CalendarDays, CircleUserRound, LogOut, ReceiptText } from "lucide-react";
import { Form, NavLink, Outlet } from "react-router";

import { requireSession } from "~/session/require-session.server";
import { homePath } from "~/session/return-path";
import { sessionContext } from "~/session/session.server";
import { Brand } from "~/ui/brand";
import { Button } from "~/ui/button";
import { Notice } from "~/ui/notice";

import type { Route } from "./+types/app-layout";

const sections = [
  { to: "/prazos", label: "Prazos", icon: CalendarDays },
  { to: "/reclamacoes", label: "Reclamações", icon: ReceiptText },
  { to: "/conta", label: "Conta", icon: CircleUserRound },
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
      <header className="bg-band bubbles text-on-band">
        <div className="mx-auto flex max-w-5xl items-center gap-8 px-4 py-3">
          <Brand to={homePath} className="focus-visible:outline-on-band" />
          <MainNavigation />
          <Form method="post" action="/sair" className="ml-auto">
            <Button type="submit" tone="band">
              <LogOut className="size-5" />
              Sair
            </Button>
          </Form>
        </div>
      </header>
      {/* No celular, a folga embaixo é a altura da navegação fixa. */}
      <main
        id="conteudo"
        tabIndex={-1}
        className="mx-auto max-w-5xl px-4 pt-6 pb-28 sm:pt-8 sm:pb-12"
      >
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

/** Fica no rodapé no celular, ao alcance do polegar, e na faixa verde em telas maiores. */
function MainNavigation() {
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-10 flex border-t border-line bg-sheet text-muted sm:static sm:flex-1 sm:gap-2 sm:border-0 sm:bg-transparent sm:text-on-band"
    >
      {sections.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className="flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-sm -outline-offset-3 hover:underline aria-[current=page]:font-bold aria-[current=page]:text-pen sm:min-h-11 sm:flex-none sm:flex-row sm:gap-2 sm:rounded-md sm:px-3 sm:text-base sm:outline-offset-2 sm:focus-visible:outline-on-band sm:aria-[current=page]:bg-bubble sm:aria-[current=page]:text-on-band"
        >
          <Icon className="size-6 sm:size-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
