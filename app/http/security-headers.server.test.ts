import { expect, test } from "vitest";

import { setSecurityHeaders } from "./security-headers.server";

test("libera em produção apenas os scripts com o nonce da resposta", () => {
  const headers = new Headers();

  setSecurityHeaders(headers, "abc", true);

  const policy = headers.get("Content-Security-Policy");
  expect(policy).toContain("script-src 'self' 'nonce-abc'");
  expect(policy).not.toContain("unsafe-inline");
});

test("não aplica a CSP em desenvolvimento", () => {
  const headers = new Headers();

  setSecurityHeaders(headers, "abc", false);

  expect(headers.has("Content-Security-Policy")).toBe(false);
});
