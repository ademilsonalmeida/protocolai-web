import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { expect, test } from "vitest";

import type { FormFailure } from "~/forms/form-failure";

import { complaintWith } from "../../tests/complaints";
import { ComplaintActions } from "./complaint-actions";
import type { Complaint } from "./schemas";

function renderActions(changes: Partial<Complaint>, failure?: FormFailure) {
  const complaint = complaintWith(changes);
  const Component = () => <ComplaintActions complaint={complaint} failure={failure} />;
  const Stub = createRoutesStub([{ path: "/", Component }]);
  render(<Stub />);
}

const titles = () => screen.getAllByRole("group").map((group) => group.firstChild?.textContent);

test("oferece a suspensão só quando a cobrança é contestada", () => {
  renderActions({ category: "Cancellation" });

  expect(titles()).not.toContain("A cobrança foi suspensa");
});

test("oferece o recebimento do histórico só depois do pedido", () => {
  renderActions({ historyRequestedAt: "2026-11-10T09:00:00-03:00" });

  expect(titles()).toEqual([
    "A empresa respondeu",
    "A cobrança foi suspensa",
    "Pedi o histórico do atendimento",
    "Recebi o histórico",
    "O problema foi resolvido",
    "Excluir reclamação",
  ]);
});

test("uma reclamação resolvida só pode ser reaberta, baixada ou excluída", () => {
  renderActions({ status: "Resolved" });

  expect(screen.getByRole("button", { name: "Reabrir" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Baixar PDF" })).toBeVisible();
  expect(titles()).toEqual(["Excluir reclamação"]);
});

test("a recusa abre somente o formulário de origem", () => {
  renderActions(
    {},
    {
      intent: "pedir-historico",
      message: "Corrija os campos indicados.",
      values: { intent: "pedir-historico", occurredAt: "2030-01-01T10:00" },
      fieldErrors: { occurredAt: "A data não pode estar no futuro." },
    },
  );

  const open = screen.getAllByRole("group").filter((group) => group.hasAttribute("open"));
  expect(open).toHaveLength(1);
  expect(screen.getByLabelText("Data do pedido")).toHaveValue("2030-01-01T10:00");
  expect(screen.getByLabelText("Data do pedido")).toBeInvalid();
});
