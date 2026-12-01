// Dates are stored as ISO 8601 strings; forms use `datetime-local` inputs (local time, no zone).

/** A date as a `datetime-local` input value in local time, e.g. "2026-12-01T09:30". */
export function toLocalInputValue(date: Date | string): string {
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function nowLocalInputValue(): string {
  return toLocalInputValue(new Date());
}

/** Turns a `datetime-local` input value into an ISO string. */
export function localInputToIso(value: string): string {
  return new Date(value).toISOString();
}
