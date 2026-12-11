import { Shell } from "@/components/Shell";
import { CategorySelect } from "@/components/CategorySelect";
import { requireMember } from "@/lib/auth";
import { getCategories, getReviewQueue, type Tx } from "@/lib/data";
import { fmt2, fmtDate } from "@/lib/format";
import { classify, confirm } from "./actions";

export const dynamic = "force-dynamic";

/** Suggested rule text: the merchant if Plaid found one, else the label without trailing numbers. */
function suggestPattern(t: Tx) {
  if (t.merchant_name) return t.merchant_name;
  return (t.name ?? "").replace(/[\d#*]+.*$/, "").trim() || (t.name ?? "");
}

export default async function Queue() {
  const { supabase } = await requireMember();
  const [cats, queue] = await Promise.all([getCategories(supabase), getReviewQueue(supabase)]);

  return (
    <Shell active="/a-classer">
      <h1>À classer</h1>
      <p className="muted">
        Les transactions sans catégorie et l'argent qui entre classé comme « transfert ». Choisis la bonne catégorie. Coche « règle » pour que les prochaines pareilles soient classées toutes seules.
      </p>
      {queue.length === 0 && <p className="notice">Rien à classer. Tout est à jour.</p>}
      <ul className="queue">
        {queue.map((t) => (
          <li key={t.transaction_id}>
            <div className="qhead">
              <div>
                <strong>{t.merchant_name ?? t.name}</strong>
                <p className="muted small">
                  {fmtDate(t.date)} · {t.account_name}
                  {t.account_mask ? ` ••${t.account_mask}` : ""} · actuellement « {t.category_name} »
                  {t.pending ? " · en attente" : ""}
                </p>
              </div>
              <span className={`amount ${t.amount < 0 ? "pos" : ""}`}>{t.amount < 0 ? "+" : "−"}{fmt2(Math.abs(t.amount))}</span>
            </div>
            <form action={classify} className="qform">
              <input type="hidden" name="transaction_id" value={t.transaction_id} />
              <CategorySelect cats={cats} value={t.category_id} />
              <input name="note" placeholder="Note (facultatif)" defaultValue={t.note ?? ""} />
              <label className="check">
                <input type="checkbox" name="rule" /> règle pour
              </label>
              <input name="pattern" defaultValue={suggestPattern(t)} size={18} aria-label="Texte de la règle" />
              <button>Classer</button>
            </form>
            <form action={confirm}>
              <input type="hidden" name="transaction_id" value={t.transaction_id} />
              <button className="link">La catégorie actuelle est bonne</button>
            </form>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
