import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { deadlineWith, now } from "../../tests/complaints";
import { DeadlineCard } from "./deadline-card";
import { measure } from "./deadline-ruler";

test("mostra situação, vencimento e base legal de um prazo em andamento", () => {
  render(<DeadlineCard deadline={deadlineWith()} now={now} />);

  expect(screen.getByRole("heading")).toHaveTextContent("Resposta da empresa");
  expect(screen.getByText("Em andamento")).toBeVisible();
  expect(screen.getByText("Vence em 4 dias, 16 de novembro de 2026")).toBeVisible();
  expect(screen.getByText("Decreto 13.135/2026, art. 21")).toBeVisible();
});

test("o prazo de suspensão, contado em horas, mostra o horário", () => {
  const deadline = deadlineWith({
    kind: "ChargeSuspension",
    dueAt: "2026-11-11T12:00:00-03:00",
    status: "Overdue",
  });

  render(<DeadlineCard deadline={deadline} now={now} />);

  expect(screen.getByText(/^Venceu ontem, 11 de novembro de 2026.*12:00$/)).toBeVisible();
});

test("o fim da guarda da gravação não é apresentado como descumprimento", () => {
  const deadline = deadlineWith({
    kind: "RecordingRetention",
    dueAt: "2026-11-10T23:59:59-03:00",
    status: "Overdue",
  });

  render(<DeadlineCard deadline={deadline} now={now} />);

  expect(screen.getByText("Encerrado")).toBeVisible();
  expect(screen.queryByText(/venc/i)).not.toBeInTheDocument();
});

test("um prazo cumprido não mostra contagem", () => {
  render(<DeadlineCard deadline={deadlineWith({ status: "Fulfilled" })} now={now} />);

  expect(screen.getByText("Cumprido")).toBeVisible();
  expect(screen.queryByText(/Vence/)).not.toBeInTheDocument();
});

test.each([
  { today: "2026-11-02T00:00:00Z", expected: { elapsed: 0, due: 100 } },
  { today: "2026-11-06T00:00:00Z", expected: { elapsed: 40, due: 100 } },
  { today: "2026-11-22T00:00:00Z", expected: { elapsed: 100, due: 50 } },
])("a régua acompanha o prazo em $today", ({ today, expected }) => {
  const deadline = deadlineWith({
    startsAt: "2026-11-02T00:00:00Z",
    dueAt: "2026-11-12T00:00:00Z",
  });

  expect(measure(deadline, today)).toEqual(expected);
});
