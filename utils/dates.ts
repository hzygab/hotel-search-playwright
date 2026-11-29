// A calendar date. month is 1-12 (1 = January).
export type DateSpec = { year: number; month: number; day: number };

export function toDate(spec: DateSpec): Date {
  return new Date(spec.year, spec.month - 1, spec.day);
}

// How many months ahead of today's month this date is
export function monthsFromToday(spec: DateSpec): number {
  const today = new Date();
  return (spec.year - today.getFullYear()) * 12 + (spec.month - 1 - today.getMonth());
}

// A date n months from today on a given day. Keeps defaults from going stale.
export function inMonths(n: number, day: number): DateSpec {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + n, 1);
  return { year: target.getFullYear(), month: target.getMonth() + 1, day };
}

// Formats a date as YYYY-MM-DD (the format the site uses in its URL)
export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}