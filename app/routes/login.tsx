import { Link, redirect, useSearchParams } from "react-router";

import { AccountPage } from "~/accounts/account-page";
import { loginSchema } from "~/accounts/schemas";
import { createApi } from "~/api/api.server";
import { ApiForm } from "~/forms/api-form";
import { PasswordField, TextField } from "~/forms/fields";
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
  const [searchParams] = useSearchParams();

  return (
    <AccountPage title="Entrar">
      {loaderData.notice && !actionData && (
        <div className="mb-5">
          <Notice tone="info">{loaderData.notice}</Notice>
        </div>
      )}
      <ApiForm failure={actionData}>
        <TextField name="email" label="E-mail" type="email" autoComplete="email" required />
        <PasswordField name="password" label="Senha" autoComplete="current-password" />
        <SubmitButton pendingLabel="Entrando…">Entrar</SubmitButton>
      </ApiForm>
      <p className="mt-6">
        Ainda não tem conta?{" "}
        <Link to={{ pathname: "/cadastro", search: searchParams.toString() }} className="link">
          Criar conta
        </Link>
      </p>
    </AccountPage>
  );
}
