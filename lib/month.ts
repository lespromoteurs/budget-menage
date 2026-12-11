const TZ = "America/Toronto";

/** First day of the current month in Toronto, as YYYY-MM-01. */
export function currentMonth(): string {
  const d = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit" }).format(new Date());
  return `${d}-01`;
}

/** Accepts ?m=YYYY-MM and returns YYYY-MM-01, falling back to the current month. */
export function parseMonth(m?: string | string[]): string {
  const v = Array.isArray(m) ? m[0] : m;
  if (v && /^\d{4}-(0[1-9]|1[0-2])$/.test(v)) return `${v}-01`;
  return currentMonth();
}

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 10);
}

export function nextMonth(month: string) {
  return shiftMonth(month, 1);
}

export function monthParam(month: string) {
  return month.slice(0, 7);
}

export function monthLabel(month: string) {
  const [y, m] = month.split("-").map(Number);
  const s = new Intl.DateTimeFormat("fr-CA", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, 1)),
  );
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Share of the month already elapsed (1 for past months, 0 for future ones). */
export function monthProgress(month: string): { elapsed: number; daysLeft: number; daysInMonth: number } {
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cur = currentMonth();
  if (month < cur) return { elapsed: 1, daysLeft: 0, daysInMonth };
  if (month > cur) return { elapsed: 0, daysLeft: daysInMonth, daysInMonth };
  const day = Number(new Intl.DateTimeFormat("en-CA", { timeZone: TZ, day: "numeric" }).format(new Date()));
  return { elapsed: day / daysInMonth, daysLeft: daysInMonth - day, daysInMonth };
}
