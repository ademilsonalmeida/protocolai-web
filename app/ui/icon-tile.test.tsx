import { expect, test } from "vitest";

import { initialOf } from "./icon-tile";

test.each([
  { name: "Operadora Exemplo", expected: "O" },
  { name: "  água", expected: "á" },
  { name: "📞 Telefonia", expected: "📞" },
  { name: "👩‍⚖️ Advocacia", expected: "👩‍⚖️" },
  { name: "", expected: "" },
])('a inicial de "$name" é "$expected"', ({ name, expected }) => {
  expect(initialOf(name)).toBe(expected);
});
