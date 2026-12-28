import type { Deadline } from "./schemas";

type Ruler = { elapsed: number; due: number };

const clamp = (value: number) => Math.min(100, Math.max(0, value));

/**
 * Posições em porcentagem. Até o vencimento, a régua termina no prazo; depois dele, termina hoje,
 * e o trecho além do prazo mostra o atraso.
 */
export function measure({ startsAt, dueAt }: Deadline, now: string): Ruler {
  const start = Date.parse(startsAt);
  const due = Date.parse(dueAt);
  const today = Date.parse(now);
  const length = Math.max(due, today) - start;
  return {
    elapsed: clamp(((today - start) / length) * 100),
    due: clamp(((due - start) / length) * 100),
  };
}

/** Régua do início do prazo até hoje. Repete o que o texto diz, por isso fica fora da leitura de tela. */
export function DeadlineRuler({ deadline, now }: { deadline: Deadline; now: string }) {
  const { elapsed, due } = measure(deadline, now);
  const isLate = due < 100;

  return (
    <svg aria-hidden="true" className="mb-3 h-4 w-full overflow-visible">
      <rect y="6" width="100%" height="4" rx="2" className="fill-line" />
      <rect y="6" width={`${Math.min(elapsed, due)}%`} height="4" rx="2" className="fill-pen" />
      {isLate && (
        <rect x={`${due}%`} y="6" width={`${100 - due}%`} height="4" className="fill-stamp-solid" />
      )}
      <line x1={`${due}%`} x2={`${due}%`} y1="1" y2="15" strokeWidth="2" className="stroke-ink" />
      <circle
        cx={`${elapsed}%`}
        cy="8"
        r="6"
        strokeWidth="2"
        className={`stroke-sheet ${isLate ? "fill-stamp-solid" : "fill-pen"}`}
      />
    </svg>
  );
}
