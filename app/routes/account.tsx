import { redirect } from "react-router";

import { deletionSchema, profileSchema } from "~/accounts/schemas";
import { ApiError } from "~/api/api-error.server";
import { ApiForm } from "~/forms/api-form";
import { PasswordField } from "~/forms/fields";
import { readForm, submitForm } from "~/forms/submit-form.server";
import { apiContext } from "~/session/require-session.server";
import { sessionContext } from "~/session/session.server";
import { SubmitButton } from "~/ui/button";
import { InitialTile } from "~/ui/icon-tile";
import { PageTitle } from "~/ui/page-title";

import type { Route } from "./+types/account";

export const loader = ({ context }: Route.LoaderArgs) =>
  context.get(apiContext).read("/users/me", profileSchema);

export async function action({ request, context }: Route.ActionArgs) {
  return submitForm(await readForm(request), deletionSchema, async (body) => {
    await context.get(apiContext).run("DELETE", "/users/me", { body }).catch(rejectPassword);
    const session = context.get(sessionContext);
    session.unset("tokens");
    session.flash("notice", "Conta e dados excluídos.");
    return redirect("/entrar");
  });
}

function rejectPassword(error: unknown): never {
  if (error instanceof ApiError && error.code === "INVALID_CREDENTIALS") {
    const message = "Senha incorreta.";
    const { status, code } = error;
    throw new ApiError({ status, code, message, fieldErrors: { password: message } });
  }

  throw error;
}

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeZone: "America/Sao_Paulo",
});

export default function Account({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <>
      <PageTitle>Conta</PageTitle>
      <section aria-label="Perfil" className="flex max-w-xl gap-4 card p-5">
        <InitialTile name={loaderData.name} />
        <dl className="grid min-w-0 gap-x-8 gap-y-2 sm:grid-cols-[auto_1fr]">
          <dt className="text-muted">Nome</dt>
          <dd className="font-bold wrap-anywhere">{loaderData.name}</dd>
          <dt className="text-muted">E-mail</dt>
          <dd className="wrap-anywhere">{loaderData.email}</dd>
          <dt className="text-muted">Conta criada em</dt>
          <dd>{dateFormat.format(new Date(loaderData.createdAt))}</dd>
        </dl>
      </section>
      <section className="mt-8 max-w-xl card p-5">
        <h2 className="text-lg font-bold">Excluir conta</h2>
        <p className="mt-2 mb-5 text-muted">
          Apaga suas reclamações, contatos, provas e dados de acesso. Não pode ser desfeito. Baixe
          os dossiês antes, se precisar deles.
        </p>
        <ApiForm failure={actionData}>
          <PasswordField name="password" label="Senha atual" autoComplete="current-password" />
          <SubmitButton tone="danger" pendingLabel="Excluindo…" className="justify-self-start">
            Excluir conta e dados
          </SubmitButton>
        </ApiForm>
      </section>
    </>
  );
}
