import { missingMessages } from "./missing-messages";

export type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

export const isControl = (element: unknown): element is Control =>
  element instanceof HTMLInputElement ||
  element instanceof HTMLTextAreaElement ||
  element instanceof HTMLSelectElement;

/**
 * Motivo de o campo não poder ser enviado, conforme os atributos HTML dele.
 * O texto do navegador não serve: sai no idioma do navegador, e não no da página.
 */
export function refusalOf(control: Control): string | undefined {
  const { validity, value } = control;
  if (validity.valueMissing) {
    return control.dataset.missing;
  }

  if (validity.typeMismatch) {
    return missingMessages.email;
  }

  // `tooShort` ignora valores postos por script, como os de um gerenciador de senhas.
  if ("minLength" in control && value !== "" && value.length < control.minLength) {
    return `Use pelo menos ${control.minLength} caracteres.`;
  }

  return validity.valid ? undefined : "Confira este campo.";
}

/** Campos do formulário que não podem ser enviados, na ordem da página. */
export function findRefused(form: HTMLFormElement): { control: Control; message: string }[] {
  return Array.from(form.elements)
    .filter(isControl)
    .flatMap((control) => {
      const message = control.willValidate ? refusalOf(control) : undefined;
      return message ? [{ control, message }] : [];
    });
}
