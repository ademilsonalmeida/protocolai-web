import { type ComponentProps, createContext, useEffect, useRef } from "react";
import { Form } from "react-router";

import { Notice } from "~/ui/notice";

import type { FormFailure } from "./form-failure";

export const FormFailureContext = createContext<FormFailure | undefined>(undefined);

type ApiFormProps = ComponentProps<typeof Form> & { failure: FormFailure | undefined };

/**
 * Formulário que funciona sem JavaScript. Mostra a recusa do servidor, repassa os erros aos campos
 * e leva o foco ao primeiro campo inválido. Senhas recusadas são apagadas da tela.
 * @example <ApiForm failure={actionData}><TextField name="email" label="E-mail" /></ApiForm>
 */
export function ApiForm({ failure, children, className = "", ...props }: ApiFormProps) {
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!failure || !form.current) {
      return;
    }

    for (const password of form.current.querySelectorAll<HTMLInputElement>("[type=password]")) {
      password.value = "";
    }
    form.current.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [failure]);

  return (
    <Form ref={form} method="post" className={`grid gap-5 ${className}`} {...props}>
      {failure && <Notice tone="error">{failure.message}</Notice>}
      <FormFailureContext value={failure}>{children}</FormFailureContext>
    </Form>
  );
}
