const timeZone = "America/Sao_Paulo";
const hour = 3_600_000;

const offsetFormat = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" });
const localFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone,
  dateStyle: "short",
  timeStyle: "short",
});
const dateFormat = new Intl.DateTimeFormat("pt-BR", { timeZone, dateStyle: "long" });
const dateTimeFormat = new Intl.DateTimeFormat("pt-BR", {
  timeZone,
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const relativeFormat = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });

export const formatDate = (iso: string): string => dateFormat.format(new Date(iso));

export const formatDateTime = (iso: string): string => dateTimeFormat.format(new Date(iso));

/** Valor de um campo `datetime-local` no horário de Brasília: `2026-11-02T10:00`. */
export const toLocalInput = (iso: string): string =>
  localFormat.format(new Date(iso)).replace(" ", "T");

/**
 * Interpreta o que foi digitado como horário de Brasília. O deslocamento sai da base de fusos,
 * porque datas antigas podem cair no horário de verão.
 * @example fromLocalInput("2026-11-02T10:00") // "2026-11-02T10:00:00-03:00"
 */
export function fromLocalInput(local: string): string {
  const asUtc = Date.parse(`${local}Z`);
  const approximate = Date.parse(`${local}${offsetAt(asUtc)}`);
  return `${local}:00${offsetAt(approximate)}`;
}

export function isLocalInput(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text)) {
    return false;
  }

  // Datas como 31 de fevereiro são "corrigidas" pelo Date; a ida e volta as revela.
  const parsed = new Date(`${text}Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(text);
}

function offsetAt(instant: number): string {
  const name = offsetFormat
    .formatToParts(instant)
    .find((part) => part.type === "timeZoneName")?.value;
  return /[+-]\d{2}:\d{2}/.exec(name ?? "")?.[0] ?? "+00:00";
}

/** Distância até uma data: "em 3 dias", "amanhã", "há 5 horas". */
export function relativeTo(iso: string, now: string): string {
  const difference = Date.parse(iso) - Date.parse(now);
  const days = dayNumber(iso) - dayNumber(now);
  if (Math.abs(difference) >= 24 * hour || Math.abs(days) > 1) {
    return relativeFormat.format(days, "day");
  }

  const hours = Math.trunc(difference / hour);
  if (hours !== 0) {
    return relativeFormat.format(hours, "hour");
  }

  const minutes = Math.trunc(difference / 60_000);
  return minutes === 0 ? "agora" : relativeFormat.format(minutes, "minute");
}

const dayNumber = (iso: string): number =>
  Date.parse(`${toLocalInput(iso).slice(0, 10)}T00:00Z`) / (24 * hour);
