export const homePath = "/prazos";

/**
 * Destino após o login. Aceita apenas caminhos desta aplicação, para que um link de login
 * não leve o usuário a outro site.
 */
export function safeReturnPath(value: string | null | undefined): string {
  if (!value?.startsWith("/") || value.includes("\\")) {
    return homePath;
  }

  const base = "http://app.invalid";
  const target = URL.canParse(value, base) ? new URL(value, base) : undefined;
  return target?.origin === base && !target.pathname.startsWith("//")
    ? target.pathname + target.search
    : homePath;
}

// Um arquivo não é uma página para onde voltar: o destino passa a ser a reclamação.
const downloadPath = /\/(dossie|provas\/(?!nova$)[^/]+)$/;

export function loginPath(from: URL): string {
  const page = from.pathname.replace(downloadPath, "") + from.search;
  return `/entrar?${new URLSearchParams({ voltar: page }).toString()}`;
}
