import { Link, redirect, useSearchParams } from "react-router";

import { AccountPage } from "~/accounts/account-page";
import { registrationSchema } from "~/accounts/schemas";
import { createApi } from "~/api/api.server";
import { ApiForm } from "~/forms/api-form";
import { PasswordField, TextField } from "~/forms/fields";
import { readForm, submitForm } from "~/forms/submit-form.server";
import { forwardedFor } from "~/http/forwarded-for.server";
import { safeReturnPath } from "~/session/return-path";
import { redirectSignedIn, sessionContext } from "~/session/session.server";
import { tokensSchema } from "~/session/tokens.server";
import { SubmitButton } from "~/ui/button";

import type { Route } from "./+types/registration";

export const middleware: Route.MiddlewareFunction[] = [redirectSignedIn];

// Sem um loader, a navegação no cliente não passaria pelo middleware.
export const loader = () => null;

export async function action({ request, url, context }: Route.ActionArgs) {
  return submitForm(await readForm(request), registrationSchema, async (account) => {
    const api = createApi({ forwardedFor: forwardedFor(request) });
    const tokens = await api.send("POST", "/users", tokensSchema, { body: account });
    context.get(sessionContext).set("tokens", tokens);
    return redirect(safeReturnPath(url.searchParams.get("voltar")));
  });
}

export default function Registration({ actionData }: Route.ComponentProps) {
  const [searchParams] = useSearchParams();

  return (
    <AccountPage title="Criar conta">
      <ApiForm failure={actionData}>
        <TextField
          name="name"
          label="Nome"
          hint="Aparece no dossiê em PDF."
          autoComplete="name"
          maxLength={120}
          required
        />
        <TextField name="email" label="E-mail" type="email" autoComplete="email" required />
        <PasswordField
          name="password"
          label="Senha"
          hint="Pelo menos 10 caracteres."
          minLength={10}
          autoComplete="new-password"
        />
        <SubmitButton pendingLabel="Criando conta…">Criar conta</SubmitButton>
      </ApiForm>
      <p className="mt-6">
        Já tem conta?{" "}
        <Link to={{ pathname: "/entrar", search: searchParams.toString() }} className="link">
          Entrar
        </Link>
      </p>
    </AccountPage>
  );
}
