import { redirect } from "react-router";

import { ApiError } from "~/api/api-error.server";
import { createApi } from "~/api/api.server";
import { forwardedFor } from "~/http/forwarded-for.server";
import { log } from "~/http/log.server";
import { sessionContext } from "~/session/session.server";

import type { Route } from "./+types/logout";

export const loader = () => redirect("/");

export async function action({ request, context }: Route.ActionArgs) {
  const session = context.get(sessionContext);
  const tokens = session.get("tokens");
  session.unset("tokens");
  if (tokens) {
    await revoke(tokens.refreshToken, forwardedFor(request));
  }

  return redirect("/");
}

// Sair deste navegador não pode depender da API: sem ela, o token apenas vence no prazo.
async function revoke(refreshToken: string, visitor: string | null): Promise<void> {
  try {
    await createApi({ forwardedFor: visitor }).run("POST", "/auth/logout", {
      body: { refreshToken },
    });
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    log("warn", "logout_not_revoked", { code: error.code });
  }
}
