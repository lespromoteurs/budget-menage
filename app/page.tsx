import Link from "next/link";
import { Shell } from "@/components/Shell";
import { MonthNav } from "@/components/MonthNav";
import { requireMember } from "@/lib/auth";
import { getBudgets, getCategories, getMonthTransactions, getReviewQueue, summarize } from "@/lib/data";
import { fmt } from "@/lib/format";
import { monthParam, monthProgress, parseMonth } from "@/lib/month";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { supabase } = await requireMember();
  const month = parseMonth((await searchParams).m);
  const [cats, txs, budgets, queue] = await Promise.all([
    getCategories(supabase),
    getMonthTransactions(supabase, month),
    getBudgets(supabase, month),
    getReviewQueue(supabase),
  ]);
  const prog = monthProgress(month);
  const s = summarize(cats, txs, budgets, prog.elapsed);
  const watch = s.rows.filter((r) => r.status !== "ok").sort((a, b) => b.pct - a.pct);
  const isOpen = prog.elapsed < 1;

  return (
    <Shell active="/">
      <MonthNav month={month} path="/" />

      <section className="hero">
        <p className="eyebrow">{isOpen ? "Reste à épargner ce mois-ci (projection)" : "Épargné ce mois-là"}</p>
        <p className={`big ${s.projectedSavings < 0 ? "neg" : "pos"}`}>{fmt(s.projectedSavings)}</p>
        <p className="muted">
          {isOpen
            ? `Si chaque catégorie reste dans son budget d'ici ${prog.daysLeft} jour${prog.daysLeft > 1 ? "s" : ""}. Plan du mois : ${fmt(s.plannedSavings)}.`
            : `Revenus ${fmt(s.incomeReceived)} moins dépenses ${fmt(s.spent)}.`}
        </p>
        {isOpen && s.incomePlanned === 0 && (
          <p className="notice">
            Le revenu prévu du mois n'est pas encore entré. <Link href={`/budget?m=${monthParam(month)}`}>Ajoute-le dans le budget</Link> pour une projection juste.
          </p>
        )}
      </section>

      <section className="tiles">
        <div>
          <p className="eyebrow">Revenus reçus</p>
          <p className="mid">{fmt(s.incomeReceived)}</p>
          <p className="muted">prévu {fmt(s.incomePlanned)}</p>
        </div>
        <div>
          <p className="eyebrow">Dépenses</p>
          <p className="mid">{fmt(s.spent)}</p>
          <p className="muted">budget {fmt(s.budgetTotal)}</p>
        </div>
        <div>
          <p className="eyebrow">Épargné à date</p>
          <p className={`mid ${s.savedSoFar < 0 ? "neg" : ""}`}>{fmt(s.savedSoFar)}</p>
          <p className="muted">revenus moins dépenses</p>
        </div>
      </section>

      {queue.length > 0 && (
        <Link href="/a-classer" className="banner">
          {queue.length} transaction{queue.length > 1 ? "s" : ""} à classer. Les chiffres seront plus justes une fois classées.
        </Link>
      )}

      <section>
        <h2>À surveiller</h2>
        {watch.length === 0 ? (
          <p className="muted">Toutes les catégories sont sous 80 % de leur budget.</p>
        ) : (
          <ul className="bars">
            {watch.map((r) => (
              <Bar key={r.category.id} {...r} />
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Par catégorie</h2>
        <ul className="bars">
          {s.rows
            .filter((r) => r.budget > 0 || r.actual !== 0)
            .map((r) => (
              <Bar key={r.category.id} {...r} />
            ))}
        </ul>
      </section>
    </Shell>
  );
}

function Bar({ category, budget, actual, remaining, pct, status }: ReturnType<typeof summarize>["rows"][number]) {
  const w = Math.min(100, Math.max(0, (Number.isFinite(pct) ? pct : 1) * 100));
  return (
    <li className={status}>
      <div className="barhead">
        <span>{category.name}</span>
        <span>
          {fmt(actual)} <span className="muted">/ {fmt(budget)}</span>
        </span>
      </div>
      <div className="track">
        <div className="fill" style={{ width: `${w}%` }} />
      </div>
      <p className="muted small">{remaining >= 0 ? `Reste ${fmt(remaining)}` : `Dépassé de ${fmt(-remaining)}`}</p>
    </li>
  );
}
