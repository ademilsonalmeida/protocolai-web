import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useActionData } from "react-router";
import { expect, test, vi } from "vitest";

import { ApiForm } from "./api-form";
import { PasswordField, TextField } from "./fields";
import type { FormFailure } from "./form-failure";
import { missingMessages } from "./missing-messages";

const failure: FormFailure = {
  message: "Corrija os campos indicados.",
  values: { email: "ana@example.com" },
  fieldErrors: { email: "Já existe uma conta com este e-mail." },
};

function Page() {
  return (
    <ApiForm failure={useActionData<FormFailure>()}>
      <TextField name="email" label="E-mail" hint="Usado para entrar." />
      <PasswordField name="password" label="Senha" />
      <button type="submit">Enviar</button>
    </ApiForm>
  );
}

test("a recusa é anunciada, descrita no campo e recebe o foco", async () => {
  const Stub = createRoutesStub([{ path: "/", Component: Page, action: () => failure }]);
  render(<Stub />);
  await userEvent.type(screen.getByLabelText("E-mail"), "ana@example.com");
  await userEvent.type(screen.getByLabelText("Senha"), "uma-senha-qualquer");

  await userEvent.click(screen.getByRole("button", { name: "Enviar" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(failure.message);
  const email = screen.getByLabelText("E-mail");
  expect(email).toHaveAccessibleDescription(
    "Usado para entrar. Já existe uma conta com este e-mail.",
  );
  expect(email).toBeInvalid();
  expect(email).toHaveFocus();
  expect(email).toHaveValue("ana@example.com");
  expect(screen.getByLabelText("Senha")).toHaveValue("");
});

function Registration() {
  return (
    <ApiForm failure={useActionData<FormFailure>()}>
      <TextField name="email" label="E-mail" type="email" missing={missingMessages.email} />
      <PasswordField name="password" label="Senha" minLength={10} />
      <button type="submit">Enviar</button>
    </ApiForm>
  );
}

function openRegistration() {
  const action = vi.fn<() => FormFailure>(() => failure);
  const Stub = createRoutesStub([{ path: "/", Component: Registration, action }]);
  render(<Stub />);
  return {
    action,
    email: screen.getByLabelText("E-mail"),
    password: screen.getByLabelText("Senha"),
  };
}

const submit = () => userEvent.click(screen.getByRole("button", { name: "Enviar" }));

test("campos inválidos são apontados em português sem chamar o servidor", async () => {
  const { action, email, password } = openRegistration();
  await userEvent.type(password, "123456789");
  expect(password).toBeValid();

  await submit();

  expect(action).not.toHaveBeenCalled();
  expect(email).toHaveAccessibleDescription("Informe um e-mail válido.");
  expect(password).toHaveAccessibleDescription("Use pelo menos 10 caracteres.");
  expect(email).toHaveFocus();
  expect(password).toHaveValue("123456789");
});

test("o erro acompanha a correção e só some quando resolvido", async () => {
  const { email, password } = openRegistration();
  await submit();
  expect(password).toHaveAccessibleDescription("Informe a senha.");

  await userEvent.type(password, "123456789");
  expect(password).toHaveAccessibleDescription("Use pelo menos 10 caracteres.");

  await userEvent.type(password, "0");
  expect(password).not.toHaveAttribute("aria-invalid");
  expect(email).toHaveAccessibleDescription("Informe um e-mail válido.");
});

test("a recusa do servidor sai da tela quando o campo é corrigido", async () => {
  const { email, password } = openRegistration();
  await userEvent.type(email, "ana@example.com");
  await userEvent.type(password, "1234567890");
  await submit();
  expect(await screen.findByRole("alert")).toBeVisible();

  await userEvent.type(email, ".br");

  expect(email).not.toHaveAttribute("aria-invalid");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
