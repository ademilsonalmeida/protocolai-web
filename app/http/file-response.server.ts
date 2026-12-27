const forwarded = ["Content-Type", "Content-Length", "Content-Disposition"];

/** Repassa um arquivo da API em fluxo, sem os demais cabeçalhos dela. */
export function fileResponse(source: Response): Response {
  const headers = new Headers({
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store",
    "Content-Disposition": "attachment",
  });
  for (const name of forwarded) {
    const value = source.headers.get(name);
    if (value) {
      headers.set(name, value);
    }
  }

  return new Response(source.body, { headers });
}
