/** Resultado de um envio recusado: o que foi digitado e o que precisa ser corrigido. */
export type FormFailure = {
  /** Identifica o formulário quando a página tem mais de um. */
  intent?: string;
  message: string;
  values: Record<string, string>;
  fieldErrors: Record<string, string>;
};
