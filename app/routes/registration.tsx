import { Mail, UserRound } from "lucide-react";
import { redirect } from "react-router";

import { AccountPage } from "~/accounts/account-page";
import { registrationSchema } from "~/accounts/schemas";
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
  return (
    <AccountPage
      title="Criar conta"
      description="Guarde protocolos e acompanhe os prazos das suas reclamações."
      alternative={{ pathname: "/entrar", label: "Entrar" }}
    >
      <ApiForm failure={actionData}>
        <TextField
          icon={UserRound}
          name="name"
          label="Nome"
          hint="Aparece no dossiê em PDF."
          autoComplete="name"
          maxLength={120}
          missing={missingMessages.name}
        />
        <TextField
          icon={Mail}
          name="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          missing={missingMessages.email}
        />
        <PasswordField
          name="password"
          label="Senha"
          hint="Pelo menos 10 caracteres."
          minLength={10}
          autoComplete="new-password"
        />
        <SubmitButton pendingLabel="Criando conta…">Criar conta</SubmitButton>
      </ApiForm>
    </AccountPage>
  );
}
