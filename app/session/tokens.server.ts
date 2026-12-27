import { z } from "zod";

import { createApi } from "~/api/api.server";

export const tokensSchema = z.object({
  accessToken: z.string().min(1),
  accessTokenExpiresAt: z.iso.datetime({ offset: true }),
  refreshToken: z.string().min(1),
});

export type Tokens = z.infer<typeof tokensSchema>;

const renewalMargin = 60_000;

export const needsRenewal = (tokens: Tokens, now = Date.now()): boolean =>
  Date.parse(tokens.accessTokenExpiresAt) - now <= renewalMargin;

type Renew = (refreshToken: string, forwardedFor?: string | null) => Promise<Tokens>;

/**
 * Garante uma única renovação por refresh token. A API revoga a sessão quando um token já usado
 * reaparece, o que aconteceria com duas abas abertas. O resultado fica disponível por um tempo
 * para requisições que ainda tragam o cookie antigo.
 */
export function createTokenRenewal(renew: Renew, reuseWindow = 60_000): Renew {
  const renewals = new Map<string, Promise<Tokens>>();

  return (refreshToken, forwardedFor) => {
    const current = renewals.get(refreshToken);
    if (current) {
      return current;
    }

    const forget = () => renewals.delete(refreshToken);
    const renewal = renew(refreshToken, forwardedFor);
    renewals.set(refreshToken, renewal);
    renewal.then(() => setTimeout(forget, reuseWindow).unref(), forget);
    return renewal;
  };
}

export const renewTokens = createTokenRenewal((refreshToken, forwardedFor) =>
  createApi({ forwardedFor }).send("POST", "/auth/refresh", tokensSchema, {
    body: { refreshToken },
  }),
);
