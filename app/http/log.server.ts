type Level = "info" | "warn" | "error";

/** Registra um evento em uma linha JSON. Nunca inclua tokens, senhas, e-mails ou corpos. */
export function log(level: Level, event: string, fields: Record<string, unknown> = {}): void {
  const line = JSON.stringify({ time: new Date().toISOString(), level, event, ...fields });
  process[level === "error" ? "stderr" : "stdout"].write(`${line}\n`);
}

/** Resume um erro para o log, com a causa quando houver. */
export function describeError(error: unknown): Record<string, unknown> {
  if (!(error instanceof Error)) {
    return { message: String(error) };
  }

  const cause = error.cause instanceof Error ? error.cause.message : undefined;
  return { name: error.name, message: error.message, cause, stack: error.stack };
}
