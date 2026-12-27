import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useActionData } from "react-router";
import { expect, test } from "vitest";

import { ApiForm } from "./api-form";
import { PasswordField, TextField } from "./fields";
import type { FormFailure } from "./form-failure";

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
