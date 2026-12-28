import { LockKeyhole, type LucideIcon } from "lucide-react";
import { type ComponentProps, type ReactNode, use, useId } from "react";

import { FormStateContext } from "./api-form";
import { missingMessages } from "./missing-messages";

// O contorno de foco fica na caixa inteira (FieldFrame), que inclui o rótulo.
const control =
  "w-full bg-transparent text-ink outline-none file:mr-3 file:rounded-md file:bg-mint file:px-3 file:py-1 file:font-semibold file:text-pen-strong";

type Labeled = {
  name: string;
  label: string;
  icon?: LucideIcon;
  hint?: ReactNode;
  defaultValue?: string;
  /** Torna o campo obrigatório e diz o que pedir quando ele está vazio. */
  missing?: string;
};

type Native<Tag extends "input" | "textarea" | "select"> = Omit<
  ComponentProps<Tag>,
  "name" | "defaultValue" | "required"
>;

function useField({
  name,
  hint,
  defaultValue,
  missing,
}: Pick<Labeled, "name" | "hint" | "defaultValue" | "missing">) {
  const id = useId();
  const { values, fieldErrors } = use(FormStateContext);
  const error = fieldErrors[name];
  const descriptions = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");

  return {
    id,
    error,
    controlProps: {
      id,
      name,
      defaultValue: values[name] ?? defaultValue,
      required: missing !== undefined,
      "data-missing": missing,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": descriptions || undefined,
    },
  };
}

type FrameProps = {
  id: string;
  label: string;
  icon?: LucideIcon;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
};

function FieldFrame({ id, label, icon: Icon, hint, error, children }: FrameProps) {
  return (
    <div className="grid gap-1.5">
      <div className="flex items-center gap-3 rounded-md border border-edge bg-sheet px-4 py-2 outline-offset-2 outline-pen has-focus-visible:outline-3 has-[[aria-invalid]]:border-stamp-solid has-[[aria-invalid]]:ring-1 has-[[aria-invalid]]:ring-stamp-solid has-[textarea]:items-start">
        {Icon && <Icon className="size-6 shrink-0 text-muted" />}
        <div className="min-w-0 flex-1">
          <label htmlFor={id} className="block text-sm text-muted">
            {label}
          </label>
          {children}
        </div>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="font-semibold text-stamp-ink">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, icon, hint, missing, ...props }: Labeled & Native<"input">) {
  const { id, error, controlProps } = useField({ hint, missing, ...props });
  return (
    <FieldFrame id={id} label={label} icon={icon} hint={hint} error={error}>
      <input {...props} {...controlProps} className={`min-h-8 ${control}`} />
    </FieldFrame>
  );
}

/** O valor de uma senha recusada nunca volta preenchido. */
export function PasswordField(props: ComponentProps<typeof TextField>) {
  return (
    <TextField
      icon={LockKeyhole}
      type="password"
      missing={missingMessages.password}
      maxLength={128}
      {...props}
    />
  );
}

export function TextArea({ label, icon, hint, missing, ...props }: Labeled & Native<"textarea">) {
  const { id, error, controlProps } = useField({ hint, missing, ...props });
  return (
    <FieldFrame id={id} label={label} icon={icon} hint={hint} error={error}>
      <textarea rows={5} {...props} {...controlProps} className={control} />
    </FieldFrame>
  );
}

type SelectProps = Labeled & Native<"select"> & { options: Record<string, string> };

export function SelectField({ label, icon, hint, missing, options, ...props }: SelectProps) {
  const { id, error, controlProps } = useField({ hint, missing, ...props });
  return (
    <FieldFrame id={id} label={label} icon={icon} hint={hint} error={error}>
      <select {...props} {...controlProps} className={`-ml-1 min-h-8 ${control}`}>
        <option value="">Escolha uma opção</option>
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </FieldFrame>
  );
}
