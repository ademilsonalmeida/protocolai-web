import { z } from "zod";

const flag = (byDefault: "true" | "false") =>
  z
    .enum(["true", "false"], { error: "deve ser true ou false" })
    .default(byDefault)
    .transform((value) => value === "true");

const environment = z.object({
  API_URL: z.url({ protocol: /^https?$/, error: "deve ser uma URL http ou https" }),
  SESSION_SECRET: z
    .string({ error: "é obrigatória" })
    .min(32, { error: "deve ter pelo menos 32 caracteres" }),
  COOKIE_SECURE: flag("true"),
  TRUST_PROXY: flag("false"),
});

export type Config = {
  apiUrl: string;
  sessionSecret: string;
  isCookieSecure: boolean;
  trustsProxy: boolean;
};

/**
 * Lê a configuração do ambiente e falha citando cada variável inválida, sem exibir valores.
 * @example const config = readConfig(process.env);
 */
export function readConfig(variables: Record<string, string | undefined>): Config {
  const parsed = environment.safeParse(variables);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((issue) => `${issue.path.join(".")} ${issue.message}`);
    throw new Error(`Configuração inválida: ${problems.join("; ")}.`);
  }

  return {
    apiUrl: parsed.data.API_URL.replace(/\/+$/, ""),
    sessionSecret: parsed.data.SESSION_SECRET,
    isCookieSecure: parsed.data.COOKIE_SECURE,
    trustsProxy: parsed.data.TRUST_PROXY,
  };
}

export const config = readConfig(process.env);
