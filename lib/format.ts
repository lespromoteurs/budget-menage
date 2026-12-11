const money = new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });
const money2 = new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD" });
export const fmt = (n: number) => money.format(Math.round(n));
export const fmt2 = (n: number) => money2.format(n);
export const fmtDate = (d: string) =>
  new Intl.DateTimeFormat("fr-CA", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(d + "T00:00:00Z"));
