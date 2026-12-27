import type { ComponentProps } from "react";
import { Link, useLocation, useNavigation } from "react-router";

type Tone = "primary" | "secondary" | "danger";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 font-semibold motion-safe:transition-colors disabled:cursor-progress disabled:opacity-60";

const tones: Record<Tone, string> = {
  primary: "bg-pen text-on-pen hover:bg-pen-strong",
  secondary: "border border-edge bg-sheet text-ink hover:border-pen hover:text-pen",
  danger: "border border-stamp-solid bg-sheet text-stamp-ink hover:bg-stamp",
};

const classesOf = (tone: Tone, className = "") => `${base} ${tones[tone]} ${className}`;

export function Button({
  tone = "primary",
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { tone?: Tone }) {
  return <button type={type} className={classesOf(tone, className)} {...props} />;
}

export function ButtonLink({
  tone = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & { tone?: Tone }) {
  return <Link className={classesOf(tone, className)} {...props} />;
}

/**
 * Botão de envio, bloqueado enquanto um envio está em andamento. O texto muda só no botão usado.
 * @example <SubmitButton pendingLabel="Salvando…">Salvar</SubmitButton>
 */
export function SubmitButton({
  pendingLabel,
  children,
  ...props
}: ComponentProps<typeof Button> & { pendingLabel: string }) {
  const { formAction, formMethod, formData } = useNavigation();
  const { pathname } = useLocation();
  const isSubmitting = formMethod === "POST";
  const isOwn =
    isSubmitting &&
    formAction?.split("?")[0] === pathname &&
    (props.name === undefined || formData?.get(props.name) === props.value);

  return (
    <Button type="submit" {...props} disabled={isSubmitting}>
      {isOwn ? pendingLabel : children}
    </Button>
  );
}
