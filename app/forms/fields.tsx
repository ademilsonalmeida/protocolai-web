import { type ComponentProps, type ReactNode, use, useId } from "react";

import { FormFailureContext } from "./api-form";

const control =
  "w-full rounded-md border border-edge bg-sheet px-3 py-2 text-ink aria-invalid:border-2 aria-invalid:border-stamp-solid";

type Labeled = { name: string; label: string; hint?: ReactNode; defaultValue?: string };

function useField({
  name,
  hint,
  defaultValue,
}: {
  name: string;
  hint?: ReactNode;
  defaultValue?: string;
}) {
  const id = useId();
  const failure = use(FormFailureContext);
  const error = failure?.fieldErrors[name];
  const descriptions = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");

  return {
    id,
    error,
    controlProps: {
      id,
      name,
      defaultValue: failure?.values[name] ?? defaultValue,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": descriptions || undefined,
    },
  };
}

type FrameProps = {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
};

function FieldFrame({ id, label, hint, error, children }: FrameProps) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="font-semibold text-stamp-ink">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  hint,
  ...props
}: Labeled & Omit<ComponentProps<"input">, "name" | "defaultValue">) {
  const { id, error, controlProps } = useField({ hint, ...props });
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      <input {...props} {...controlProps} className={`min-h-11 ${control}`} />
    </FieldFrame>
  );
}

/** O valor de uma senha recusada nunca volta preenchido. */
export function PasswordField(props: ComponentProps<typeof TextField>) {
  return <TextField type="password" required maxLength={128} {...props} />;
}

export function TextArea({
  label,
  hint,
  ...props
}: Labeled & Omit<ComponentProps<"textarea">, "name" | "defaultValue">) {
  const { id, error, controlProps } = useField({ hint, ...props });
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      <textarea rows={5} {...props} {...controlProps} className={control} />
    </FieldFrame>
  );
}

type SelectProps = Labeled &
  Omit<ComponentProps<"select">, "name" | "defaultValue"> & { options: Record<string, string> };

export function SelectField({ label, hint, options, ...props }: SelectProps) {
  const { id, error, controlProps } = useField({ hint, ...props });
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      <select {...props} {...controlProps} className={`min-h-11 ${control}`}>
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
