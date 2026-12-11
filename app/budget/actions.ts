"use server";

import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/auth";

export async function saveBudget(formData: FormData) {
  const { supabase } = await requireMember();
  const categoryId = Number(formData.get("category_id"));
  const raw = String(formData.get("amount") ?? "").replace(/\s/g, "").replace(",", ".");
  const amount = Number(raw);
  const month = String(formData.get("month"));
  const scope = String(formData.get("scope")); // "mois" or "defaut"
  if (!Number.isInteger(categoryId) || !Number.isFinite(amount) || amount < 0) return;
  const targetMonth = scope === "mois" ? month : null;

  let q = supabase.from("budgets").select("id").eq("category_id", categoryId);
  q = targetMonth ? q.eq("month", targetMonth) : q.is("month", null);
  const { data: existing } = await q.maybeSingle();
  if (existing) {
    await supabase.from("budgets").update({ amount }).eq("id", existing.id);
  } else {
    await supabase.from("budgets").insert({ category_id: categoryId, month: targetMonth, amount });
  }
  revalidatePath("/budget");
  revalidatePath("/");
}
