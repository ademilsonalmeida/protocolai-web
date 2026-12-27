import { expect, test, vi } from "vitest";

import { tokensExpiringIn } from "../../tests/api-server";
import { createTokenRenewal, needsRenewal, type Tokens } from "./tokens.server";

test.each([
  { seconds: 61, expected: false },
  { seconds: 60, expected: true },
  { seconds: -5, expected: true },
])("com $seconds s de validade, precisa renovar: $expected", ({ seconds, expected }) => {
  vi.useFakeTimers();
  try {
    expect(needsRenewal(tokensExpiringIn(seconds))).toBe(expected);
  } finally {
    vi.useRealTimers();
  }
});

test("requisições simultâneas e atrasadas compartilham a mesma renovação", async () => {
  const renewed = tokensExpiringIn(900, "2");
  const renew = vi.fn<() => Promise<Tokens>>().mockResolvedValue(renewed);
  const renewOnce = createTokenRenewal(renew);

  const simultaneous = await Promise.all([renewOnce("refresh-1"), renewOnce("refresh-1")]);
  const late = await renewOnce("refresh-1");

  expect([...simultaneous, late]).toEqual([renewed, renewed, renewed]);
  expect(renew).toHaveBeenCalledOnce();
});

test("uma renovação que falhou pode ser tentada de novo", async () => {
  const renewed = tokensExpiringIn(900, "2");
  const renew = vi
    .fn<() => Promise<Tokens>>()
    .mockRejectedValueOnce(new Error("fora do ar"))
    .mockResolvedValue(renewed);
  const renewOnce = createTokenRenewal(renew);

  await expect(renewOnce("refresh-1")).rejects.toThrow("fora do ar");

  await expect(renewOnce("refresh-1")).resolves.toEqual(renewed);
});
