import {
  type ChangeEvent,
  type ComponentProps,
  createContext,
  type SubmitEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { Form } from "react-router";

import { Notice } from "~/ui/notice";

import { findRefused, isControl, refusalOf } from "./field-refusal";
import type { FormFailure } from "./form-failure";

type FormState = Pick<FormFailure, "values" | "fieldErrors">;

export const FormStateContext = createContext<FormState>({ values: {}, fieldErrors: {} });

type ApiFormProps = Omit<ComponentProps<typeof Form>, "onSubmit" | "onChange" | "noValidate"> & {
  failure: FormFailure | undefined;
};

/**
 * Formulário que funciona sem JavaScript. Mostra a recusa do servidor, repassa os erros aos campos
 * e leva o foco ao primeiro campo inválido. Senhas recusadas são apagadas da tela.
 * Com JavaScript, aponta os campos inválidos antes do envio e reavalia cada um durante a correção.
 * @example <ApiForm failure={actionData}><TextField name="email" label="E-mail" /></ApiForm>
 */
export function ApiForm({ failure, children, className = "", ...props }: ApiFormProps) {
  const form = useRef<HTMLFormElement>(null);
  const [fieldErrors, setFieldErrors] = useFieldErrors(failure);

  useEffect(() => {
    if (!failure || !form.current) {
      return;
    }

    for (const password of form.current.querySelectorAll<HTMLInputElement>("[type=password]")) {
      password.value = "";
    }
    form.current.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [failure]);

  function refuseInvalid(event: SubmitEvent<HTMLFormElement>) {
    const refused = findRefused(event.currentTarget);
    if (refused.length === 0) {
      return;
    }

    event.preventDefault();
    const errors = refused.map(({ control, message }) => [control.name, message]);
    // O motivo precisa estar na página quando o foco chega: o leitor de tela lê os dois juntos.
    flushSync(() => setFieldErrors(Object.fromEntries(errors)));
    refused[0]?.control.focus();
  }

  function recheck({ target }: ChangeEvent<HTMLFormElement>) {
    // Quem ainda não errou digita sem interrupção.
    if (isControl(target) && fieldErrors[target.name]) {
      const { [target.name]: _, ...others } = fieldErrors;
      const message = refusalOf(target);
      setFieldErrors(message ? { ...others, [target.name]: message } : others);
    }
  }

  return (
    <Form
      ref={form}
      method="post"
      className={`grid gap-5 ${className}`}
      noValidate
      onSubmit={refuseInvalid}
      onChange={recheck}
      {...props}
    >
      {failure && !isCorrected(failure, fieldErrors) && (
        <Notice tone="error">{failure.message}</Notice>
      )}
      <FormStateContext value={{ values: failure?.values ?? {}, fieldErrors }}>
        {children}
      </FormStateContext>
    </Form>
  );
}

const noErrors: Record<string, string> = {};

/** Erros à vista. Cada nova resposta do servidor substitui os anteriores. */
function useFieldErrors(failure: FormFailure | undefined) {
  const [fieldErrors, setFieldErrors] = useState(failure?.fieldErrors ?? noErrors);
  const [shownFailure, setShownFailure] = useState(failure);
  if (failure !== shownFailure) {
    setShownFailure(failure);
    setFieldErrors(failure?.fieldErrors ?? noErrors);
  }

  return [fieldErrors, setFieldErrors] as const;
}

/** O aviso que pede a correção dos campos perde o sentido quando nenhum está indicado. */
const isCorrected = (failure: FormFailure, fieldErrors: Record<string, string>) =>
  Object.keys(failure.fieldErrors).length > 0 && Object.keys(fieldErrors).length === 0;
