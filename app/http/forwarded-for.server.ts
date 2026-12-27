import { config } from "~/config.server";

/** Endereço do visitante informado pelo proxy. Sem um proxy confiável, o cabeçalho é ignorado. */
export const forwardedFor = (request: Request): string | null =>
  config.trustsProxy ? request.headers.get("X-Forwarded-For") : null;
