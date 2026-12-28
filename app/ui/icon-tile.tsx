import type { LucideIcon } from "lucide-react";

/** Ícone decorativo em um quadro menta. O texto ao lado dá o significado. */
export function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-mint text-pen">
      <Icon className="size-6" />
    </span>
  );
}

/** Primeira letra de um nome no lugar do ícone. */
export function InitialTile({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-11 shrink-0 place-items-center rounded-lg bg-mint text-xl font-bold text-pen-strong uppercase"
    >
      {initialOf(name)}
    </span>
  );
}

const letters = new Intl.Segmenter("pt-BR");

/** O primeiro caractere como a pessoa o vê: um emoji ou uma letra acentuada não é cortado ao meio. */
export function initialOf(name: string): string {
  const [first] = letters.segment(name.trim());
  return first?.segment ?? "";
}
