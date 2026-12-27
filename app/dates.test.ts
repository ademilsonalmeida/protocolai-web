import { expect, test } from "vitest";

import { fromLocalInput, isLocalInput, relativeTo, toLocalInput } from "./dates";

test.each([
  ["2026-11-02T10:00", "2026-11-02T10:00:00-03:00"],
  // Horário de verão, extinto em 2019.
  ["2018-12-10T10:00", "2018-12-10T10:00:00-02:00"],
])("interpreta %s no horário de Brasília", (local, expected) => {
  expect(fromLocalInput(local)).toBe(expected);
});

test("preenche o campo no horário de Brasília, seja qual for o deslocamento recebido", () => {
  expect(toLocalInput("2026-11-03T01:30:00+00:00")).toBe("2026-11-02T22:30");
});

test.each(["", "2026-11-02", "2026-02-31T10:00", "2026-13-01T10:00", "ontem"])(
  "recusa a data %j",
  (text) => {
    expect(isLocalInput(text)).toBe(false);
  },
);

test.each([
  ["2026-11-05T23:59:59-03:00", "em 3 dias"],
  ["2026-11-02T15:00:00-03:00", "em 5 horas"],
  ["2026-11-02T10:20:00-03:00", "em 20 minutos"],
  ["2026-11-02T09:59:30-03:00", "agora"],
  ["2026-11-02T07:00:00-03:00", "há 3 horas"],
  ["2026-10-30T23:59:59-03:00", "há 3 dias"],
])("descreve a distância até %s", (date, expected) => {
  expect(relativeTo(date, "2026-11-02T10:00:00-03:00")).toBe(expected);
});
