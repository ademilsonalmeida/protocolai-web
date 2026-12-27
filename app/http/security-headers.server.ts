/**
 * Cabeçalhos de segurança de um documento HTML. O nonce libera só os scripts desta resposta.
 * Em desenvolvimento a CSP fica de fora, porque o Vite injeta estilos e scripts próprios.
 */
export function setSecurityHeaders(headers: Headers, nonce: string, isProduction: boolean): void {
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "same-origin");
  headers.set("Permissions-Policy", "camera=(), geolocation=(), microphone=()");
  if (isProduction) {
    headers.set("Content-Security-Policy", contentSecurityPolicy(nonce));
  }
}

function contentSecurityPolicy(nonce: string): string {
  return [
    "default-src 'none'",
    `script-src 'self' 'nonce-${nonce}'`,
    "style-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}
