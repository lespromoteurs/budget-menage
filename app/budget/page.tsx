import Link from "next/link";
import { Shell } from "@/components/Shell";
import { MonthNav } from "@/components/MonthNav";
import { requireMember } from "@/lib/auth";
import { getBudgets, getCategories, getMonthTransactions, summarize } from "@/lib/data";
import { fmt } from "@/lib/format";
import { monthParam, monthProgress, parseMonth } from "@/lib/month";
import { saveBudget } from "./actions";

export const dynamic = "force-dynamic";

export default async function Budget({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { supabase } = await requireMember();
  const month = parseMonth((await searchParams).m);
  const [cats, txs, budgets] = await Promise.all([
    getCategories(supabase),
    getMonthTransactions(supabase, month),
    getBudgets(supabase, month),
  ]);
  const s = summarize(cats, txs, budgets, monthProgress(month).elapsed);
  const revenu = cats.find((c) => c.kind === "revenu");

  return (
    <Shell active="/budget">
      <MonthNav month={month} path="/budget" />
      <p className="muted">
        Un montant « tous les mois » sert de budget par défaut. « Ce mois seulement » le remplace pour {monthParam(month)}.
      </p>
      <div className="tablewrap">
        <table className="grid">
          <thead>
            <tr>
              <th>Catégorie</th>
              <th className="num">Réel</th>
              <th className="num">Écart</th>
              <th>Budget</th>
            </tr>
          </thead>
          <tbody>
            {revenu && (
              <Row
                key={revenu.id}
                id={revenu.id}
                name="Revenu prévu"
                actual={s.incomeReceived}
                budget={budgets.get(revenu.id)}
                diff={s.incomeReceived - (budgets.get(revenu.id)?.amount ?? 0)}
                month={month}
                income
              />
            )}
            {s.rows.map((r) => (
              <Row
                key={r.category.id}
                id={r.category.id}
                name={r.category.name}
                actual={r.actual}
                budget={budgets.get(r.category.id)}
                diff={r.remaining}
                status={r.status}
                month={month}
                txHref={`/transactions?m=${monthParam(month)}&c=${r.category.id}`}
              />
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th>Épargne prévue</th>
              <th className="num" colSpan={2}>{fmt(s.plannedSavings)}</th>
              <th className="muted small">revenu prévu moins budgets</th>
            </tr>
          </tfoot>
        </table>
      </div>
    </Shell>
  );
}

function Row(props: {
  id: number;
  name: string;
  actual: number;
  budget?: { amount: number; specific: boolean };
  diff: number;
  status?: string;
  month: string;
  income?: boolean;
  txHref?: string;
}) {
  const { id, name, actual, budget, diff, status, month, income, txHref } = props;
  return (
    <tr className={status ?? ""}>
      <td>
        {txHref ? <Link href={txHref}>{name}</Link> : <strong>{name}</strong>}
        {budget?.specific && <span className="tag">ce mois</span>}
      </td>
      <td className="num">{fmt(actual)}</td>
      <td className={`num ${diff < 0 && !income ? "neg" : ""}`}>{fmt(diff)}</td>
      <td>
        <form action={saveBudget} className="inline">
          <input type="hidden" name="category_id" value={id} />
          <input type="hidden" name="month" value={month} />
          <input name="amount" inputMode="decimal" defaultValue={budget?.amount ?? ""} placeholder="0" size={7} />
          <select name="scope" defaultValue={budget?.specific ? "mois" : "defaut"}>
            <option value="defaut">tous les mois</option>
            <option value="mois">ce mois seulement</option>
          </select>
          <button>OK</button>
        </form>
      </td>
    </tr>
  );
}
