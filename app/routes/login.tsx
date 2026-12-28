import { Mail } from "lucide-react";
import { redirect } from "react-router";

import { AccountPage } from "~/accounts/account-page";
import { loginSchema } from "~/accounts/schemas";
import { createApi } from "~/api/api.server";
import { ApiForm } from "~/forms/api-form";
import { PasswordField, TextField } from "~/forms/fields";
import { missingMessages } from "~/forms/missing-messages";
import { readForm, submitForm } from "~/forms/submit-form.server";
import { forwardedFor } from "~/http/forwarded-for.server";
import { safeReturnPath } from "~/session/return-path";
import { redirectSignedIn, sessionContext } from "~/session/session.server";
import { tokensSchema } from "~/session/tokens.server";
import { SubmitButton } from "~/ui/button";
import { Notice } from "~/ui/notice";

import type { Route } from "./+types/login";

export const middleware: Route.MiddlewareFunction[] = [redirectSignedIn];

export const loader = ({ context }: Route.LoaderArgs) => ({
  notice: context.get(sessionContext).get("notice"),
});

export async function action({ request, url, context }: Route.ActionArgs) {
  return submitForm(await readForm(request), loginSchema, async (credentials) => {
    const api = createApi({ forwardedFor: forwardedFor(request) });
    const tokens = await api.send("POST", "/auth/login", tokensSchema, { body: credentials });
    context.get(sessionContext).set("tokens", tokens);
    return redirect(safeReturnPath(url.searchParams.get("voltar")));
  });
}

export default function Login({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <AccountPage
      title="Entrar"
      description="Veja seus prazos e protocolos."
      alternative={{ pathname: "/cadastro", label: "Criar conta" }}
    >
      {loaderData.notice && !actionData && (
        <div className="mb-5">
          <Notice tone="info">{loaderData.notice}</Notice>
        </div>
      )}
      <ApiForm failure={actionData}>
        <TextField
          icon={Mail}
          name="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          missing={missingMessages.email}
        />
        <PasswordField name="password" label="Senha" autoComplete="current-password" />
        <SubmitButton pendingLabel="Entrando…">Entrar</SubmitButton>
      </ApiForm>
    </AccountPage>
  );
}
