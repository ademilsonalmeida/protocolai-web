import type { ReactNode } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";

import type { Route } from "./+types/root";
import { provideSession } from "./session/session.server";
import { ErrorPage } from "./ui/error-page";
import { RouteProgress } from "./ui/route-progress";

import "./app.css";

export const middleware: Route.MiddlewareFunction[] = [provideSession];

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className="scroll-pb-24 sm:scroll-pb-0">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <a
          href="#conteudo"
          className="absolute left-4 z-20 -translate-y-full rounded-b-md bg-pen px-4 py-2 font-semibold text-on-pen focus:translate-y-0"
        >
          Pular para o conteúdo
        </a>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <>
      <RouteProgress />
      <Outlet />
    </>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return <ErrorPage error={error} />;
}
