import {
  createContext,
  createCookieSessionStorage,
  type MiddlewareFunction,
  redirect,
  type Session,
} from "react-router";

import { config } from "~/config.server";

import { homePath } from "./return-path";
import type { Tokens } from "./tokens.server";

type SessionData = { tokens: Tokens };
type FlashData = { notice: string };

export type AppSession = Session<SessionData, FlashData>;

const thirtyDays = 60 * 60 * 24 * 30;

const storage = createCookieSessionStorage<SessionData, FlashData>({
  cookie: {
    name: "__sessao",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: thirtyDays,
    secure: config.isCookieSecure,
    secrets: [config.sessionSecret],
  },
});

export const sessionContext = createContext<AppSession>();

/** Lê a sessão do cookie e a grava na resposta somente quando algo mudou. */
export const provideSession: MiddlewareFunction<Response> = async ({ request, context }, next) => {
  const session = await storage.getSession(request.headers.get("Cookie"));
  const original = JSON.stringify(session.data);
  context.set(sessionContext, session);

  const response = await next();
  if (JSON.stringify(session.data) !== original) {
    response.headers.append("Set-Cookie", await serialize(session));
  }

  return response;
};

const serialize = (session: AppSession): Promise<string> =>
  Object.keys(session.data).length === 0
    ? storage.destroySession(session)
    : storage.commitSession(session);

/** Leva quem já entrou direto para a área interna. */
export const redirectSignedIn: MiddlewareFunction<Response> = ({ context }) => {
  if (context.get(sessionContext).has("tokens")) {
    throw redirect(homePath);
  }
};
