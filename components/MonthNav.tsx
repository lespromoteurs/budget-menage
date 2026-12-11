import Link from "next/link";
import { currentMonth, monthLabel, monthParam, shiftMonth } from "@/lib/month";

export function MonthNav({ month, path }: { month: string; path: string }) {
  const prev = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);
  return (
    <div className="monthnav">
      <Link href={`${path}?m=${monthParam(prev)}`} aria-label="Mois précédent">‹</Link>
      <span>{monthLabel(month)}</span>
      {month < currentMonth() ? (
        <Link href={`${path}?m=${monthParam(next)}`} aria-label="Mois suivant">›</Link>
      ) : (
        <span className="muted">›</span>
      )}
    </div>
  );
}
