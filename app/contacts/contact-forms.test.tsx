import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { expect, test } from "vitest";

import { ContactForms, type ContactResult } from "./contact-forms";

function renderForms(result?: ContactResult) {
  const Component = () => (
    <ContactForms newId="0193a1b2-0000-7000-8000-000000000001" result={result} />
  );
  const Stub = createRoutesStub([{ path: "/", Component }]);
  render(<Stub />);
}

test("o consentimento é obrigatório e começa desmarcado", () => {
  renderForms();

  const consent = screen.getByRole("checkbox", { name: /Anthropic/ });
  expect(consent).not.toBeChecked();
  expect(consent).toBeRequired();
});

test("a leitura do print preenche campos editáveis e pede conferência", async () => {
  renderForms({
    suggestion: {
      companyName: "Operadora Exemplo",
      channel: "Chat",
      occurredAt: "2026-11-09T14:20",
      protocolNumber: "2026000123",
      notes: undefined,
    },
  });

  expect(screen.getByText(/Confira os dados lidos/)).toHaveTextContent("Operadora Exemplo");
  expect(screen.getByLabelText("Canal")).toHaveValue("Chat");
  expect(screen.getByLabelText("Data do contato")).toHaveValue("2026-11-09T14:20");
  const protocol = screen.getByLabelText(/^Número do protocolo/);
  await userEvent.clear(protocol);
  await userEvent.type(protocol, "999");
  expect(protocol).toHaveValue("999");
});

test("a falha na leitura mantém o preenchimento manual", () => {
  renderForms({
    intent: "ler-print",
    message: "A leitura de prints não está disponível.",
    values: {},
    fieldErrors: {},
  });

  expect(screen.getByRole("alert")).toHaveTextContent("não está disponível");
  expect(screen.getByRole("button", { name: "Registrar contato" })).toBeEnabled();
});
