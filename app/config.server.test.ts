import { expect, test } from "vitest";

import { readConfig } from "./config.server";

const valid = { API_URL: "http://api.test/", SESSION_SECRET: "s".repeat(32) };

test("usa padrões seguros quando as opções não são informadas", () => {
  expect(readConfig(valid)).toEqual({
    apiUrl: "http://api.test",
    sessionSecret: valid.SESSION_SECRET,
    isCookieSecure: true,
    trustsProxy: false,
    port: 3000,
  });
});

test("cita todas as variáveis inválidas sem revelar os valores", () => {
  const read = () =>
    readConfig({ API_URL: "ftp://x", SESSION_SECRET: "curta", TRUST_PROXY: "1", PORT: "web" });

  expect(read).toThrow(/API_URL.*SESSION_SECRET.*TRUST_PROXY.*PORT/);
  expect(read).not.toThrow(/curta/);
});
