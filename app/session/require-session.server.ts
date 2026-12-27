import { createContext, data, type MiddlewareFunction, redirect } from "react-router";

import { ApiError } from "~/api/api-error.server";
import { type Api, createApi } from "~/api/api.server";
import { forwardedFor } from "~/http/forwarded-for.server";

import { loginPath } from "./return-path";
import { type AppSession, sessionContext } from "./session.server";
import { needsRenewal, renewTokens, type Tokens } from "./tokens.server";

/** API em nome do usuário da sessão. Só existe em rotas protegidas por {@link requireSession}. */
export const apiContext = createContext<Api>();

/** Exige uma sessão válida, renova o token perto do vencimento e fornece a API autenticada. */
export const requireSession: MiddlewareFunction<Response> = async (
  { request, url, context },
  next,
) => {
  const session = context.get(sessionContext);
  const tokens = session.get("tokens");
  if (!tokens) {
    throw redirect(loginPath(url));
  }

  const expire = () => expireSession(session, url);
  const visitor = forwardedFor(request);
  const current = await currentTokens(tokens, visitor, expire);
  session.set("tokens", current);
  context.set(
    apiContext,
    createApi({
      accessToken: current.accessToken,
      forwardedFor: visitor,
      onUnauthorized: expire,
    }),
  );

  const response = await next();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
};

async function currentTokens(
  tokens: Tokens,
  visitor: string | null,
  expire: () => never,
): Promise<Tokens> {
  if (!needsRenewal(tokens)) {
    return tokens;
  }

  try {
    return await renewTokens(tokens.refreshToken, visitor);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return expire();
    }

    if (Date.parse(tokens.accessTokenExpiresAt) > Date.now()) {
      return tokens;
    }

    throw data(null, { status: 503 });
  }
}

function expireSession(session: AppSession, url: URL): never {
  session.unset("tokens");
  session.flash("notice", "Sua sessão expirou. Entre novamente.");
  throw redirect(loginPath(url));
}
