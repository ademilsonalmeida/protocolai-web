import type { ReactNode } from "react";

import { ApiForm } from "~/forms/api-form";
import { TextField } from "~/forms/fields";
import type { FormFailure } from "~/forms/form-failure";
import { SubmitButton } from "~/ui/button";

import type { Change } from "./changes.server";
import { brasiliaHint } from "./complaint-form";

type Target = Record<string, string>;

type ChangeFormProps = {
  intent: Change["intent"];
  /** Item a que a mudança se refere, quando não é a própria reclamação. */
  target?: Target;
  failure: FormFailure | undefined;
  submit: string;
  tone?: "primary" | "secondary" | "danger";
  children?: ReactNode;
};

const noTarget: Target = {};

const belongsTo = (failure: FormFailure | undefined, intent: string, target: Target) =>
  failure?.intent === intent &&
  Object.entries(target).every(([name, value]) => failure.values[name] === value);

/** Formulário de uma mudança. Mostra só a recusa que pertence a ele. */
export function ChangeForm(props: ChangeFormProps) {
  const { intent, target = noTarget, failure, submit, tone = "primary", children } = props;

  return (
    <ApiForm failure={belongsTo(failure, intent, target) ? failure : undefined}>
      {Object.entries(target).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {children}
      <SubmitButton
        name="intent"
        value={intent}
        tone={tone}
        pendingLabel="Enviando…"
        className="justify-self-start"
      >
        {submit}
      </SubmitButton>
    </ApiForm>
  );
}

type DisclosureProps = ChangeFormProps & { title: string };

/** Mudança recolhida sob um título. Abre sozinha quando o servidor recusa o envio. */
export function ChangeDisclosure({ title, ...props }: DisclosureProps) {
  const isRefused = belongsTo(props.failure, props.intent, props.target ?? noTarget);

  return (
    <details open={isRefused} className="group">
      <summary className="cursor-pointer py-2 font-semibold text-pen hover:text-pen-strong">
        {title}
      </summary>
      <div className="pt-2 pb-4">
        <ChangeForm {...props} />
      </div>
    </details>
  );
}

export function DateField({ name = "occurredAt", label }: { name?: string; label: string }) {
  return <TextField name={name} label={label} hint={brasiliaHint} type="datetime-local" required />;
}
