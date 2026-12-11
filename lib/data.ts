import type { SupabaseClient } from "@supabase/supabase-js";
import { nextMonth } from "./month";

export type Category = { id: number; slug: string; name: string; kind: "depense" | "revenu" | "transfert"; sort_order: number };
export type Tx = {
  transaction_id: string;
  date: string;
  amount: number;
  name: string | null;
  merchant_name: string | null;
  pending: boolean;
  note: string | null;
  account_name: string;
  account_mask: string | null;
  account_type: string;
  category_id: number;
  category_name: string;
  category_kind: Category["kind"];
  pfc_detailed: string | null;
  reviewed_at: string | null;
};

const TX_COLS =
  "transaction_id,date,amount,name,merchant_name,pending,note,account_name,account_mask,account_type,category_id,category_name,category_kind,pfc_detailed,reviewed_at";

export async function getCategories(sb: SupabaseClient): Promise<Category[]> {
  const { data, error } = await sb.from("categories").select("id,slug,name,kind,sort_order").order("sort_order");
  if (error) throw error;
  return data as Category[];
}

export async function getMonthTransactions(sb: SupabaseClient, month: string): Promise<Tx[]> {
  const { data, error } = await sb
    .from("v_transactions")
    .select(TX_COLS)
    .gte("date", month)
    .lt("date", nextMonth(month))
    .order("date", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((t) => ({ ...t, amount: Number(t.amount) })) as Tx[];
}

/** Budget per category for a month: the month's own amount if set, else the default (month null). */
export async function getBudgets(sb: SupabaseClient, month: string) {
  const { data, error } = await sb.from("budgets").select("category_id,month,amount").or(`month.is.null,month.eq.${month}`);
  if (error) throw error;
  const byCat = new Map<number, { amount: number; specific: boolean }>();
  for (const b of data ?? []) {
    const specific = b.month !== null;
    const cur = byCat.get(b.category_id);
    if (!cur || (specific && !cur.specific)) byCat.set(b.category_id, { amount: Number(b.amount), specific });
  }
  return byCat;
}

/** Transactions waiting for a human look: unclassified, or money coming in that is labelled as a transfer. */
export async function getReviewQueue(sb: SupabaseClient): Promise<Tx[]> {
  const { data, error } = await sb
    .from("v_transactions")
    .select(TX_COLS)
    .is("reviewed_at", null)
    .order("date", { ascending: false })
    .limit(500);
  if (error) throw error;
  return ((data ?? []) as Tx[])
    .map((t) => ({ ...t, amount: Number(t.amount) }))
    .filter(
      (t) =>
        t.category_name === "Autre" ||
        (t.category_kind === "transfert" && t.amount < 0 && !(t.pfc_detailed ?? "").startsWith("LOAN_PAYMENTS")),
    );
}

export type MonthSummary = ReturnType<typeof summarize>;

/** Core numbers for a month. Plaid sign convention: positive amount = money out. */
export function summarize(cats: Category[], txs: Tx[], budgets: Map<number, { amount: number; specific: boolean }>, elapsed: number) {
  const revenuCat = cats.find((c) => c.kind === "revenu");
  const spend = new Map<number, number>();
  let incomeReceived = 0;
  for (const t of txs) {
    if (t.category_kind === "revenu") incomeReceived += -t.amount;
    else if (t.category_kind === "depense") spend.set(t.category_id, (spend.get(t.category_id) ?? 0) + t.amount);
  }
  const incomePlanned = revenuCat ? budgets.get(revenuCat.id)?.amount ?? 0 : 0;
  const rows = cats
    .filter((c) => c.kind === "depense")
    .map((c) => {
      const budget = budgets.get(c.id)?.amount ?? 0;
      const actual = spend.get(c.id) ?? 0;
      const pct = budget > 0 ? actual / budget : actual > 0 ? Infinity : 0;
      const status = pct > 1 ? "over" : pct >= 0.8 ? "warn" : "ok";
      return { category: c, budget, actual, remaining: budget - actual, pct, status } as const;
    });
  const spent = rows.reduce((s, r) => s + r.actual, 0);
  const budgetTotal = rows.reduce((s, r) => s + r.budget, 0);
  // Expected spend by month end: at least the budget, or what is already spent if higher.
  const expectedSpend = elapsed >= 1 ? spent : rows.reduce((s, r) => s + Math.max(r.budget, r.actual), 0);
  const expectedIncome = elapsed >= 1 ? incomeReceived : Math.max(incomePlanned, incomeReceived);
  return {
    incomeReceived,
    incomePlanned,
    spent,
    budgetTotal,
    savedSoFar: incomeReceived - spent,
    plannedSavings: incomePlanned - budgetTotal,
    projectedSavings: expectedIncome - expectedSpend,
    rows,
  };
}
