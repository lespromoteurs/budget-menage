import { Shell } from "@/components/Shell";
import { MonthNav } from "@/components/MonthNav";
import { CategorySelect } from "@/components/CategorySelect";
import { requireMember } from "@/lib/auth";
import { getCategories, getMonthTransactions } from "@/lib/data";
import { fmt2, fmtDate } from "@/lib/format";
import { parseMonth } from "@/lib/month";
import { classify } from "../a-classer/actions";

export const dynamic = "force-dynamic";

export default async function Transactions({ searchParams }: { searchParams: Promise<{ m?: string; c?: string }> }) {
  const { supabase } = await requireMember();
  const sp = await searchParams;
  const month = parseMonth(sp.m);
  const [cats, all] = await Promise.all([getCategories(supabase), getMonthTransactions(supabase, month)]);
  const catFilter = sp.c ? Number(sp.c) : null;
  const txs = catFilter ? all.filter((t) => t.category_id === catFilter) : all;
  const catName = catFilter ? cats.find((c) => c.id === catFilter)?.name : null;

  return (
    <Shell active="/transactions">
      <MonthNav month={month} path="/transactions" />
      {catName && <p className="muted">Catégorie : {catName}</p>}
      <div className="tablewrap">
        <table className="grid">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th className="num">Montant</th>
              <th>Catégorie</th>
            </tr>
          </thead>
          <tbody>
            {txs.map((t) => (
              <tr key={t.transaction_id} className={t.category_kind === "transfert" ? "dim" : ""}>
                <td className="nowrap">{fmtDate(t.date)}</td>
                <td>
                  {t.merchant_name ?? t.name}
                  <p className="muted small">
                    {t.account_name}
                    {t.pending ? " · en attente" : ""}
                    {t.note ? ` · ${t.note}` : ""}
                  </p>
                </td>
                <td className={`num ${t.amount < 0 ? "pos" : ""}`}>{t.amount < 0 ? "+" : "−"}{fmt2(Math.abs(t.amount))}</td>
                <td>
                  <form action={classify} className="inline">
                    <input type="hidden" name="transaction_id" value={t.transaction_id} />
                    <CategorySelect cats={cats} value={t.category_id} />
                    <button>OK</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
