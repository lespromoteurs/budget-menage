"use server";

import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/auth";

/** Sets a transaction's category. Optionally saves a rule so matching transactions are classified the same way. */
export async function classify(formData: FormData) {
  const { supabase } = await requireMember();
  const id = String(formData.get("transaction_id"));
  const categoryId = Number(formData.get("category_id"));
  const note = String(formData.get("note") ?? "").trim();
  const pattern = String(formData.get("pattern") ?? "").trim();
  const makeRule = formData.get("rule") === "on";
  if (!id || !Number.isInteger(categoryId)) return;

  await supabase
    .from("transactions")
    .update({ category_override_id: categoryId, reviewed_at: new Date().toISOString(), ...(note ? { note } : {}) })
    .eq("transaction_id", id);

  if (makeRule && pattern.length >= 3) {
    await supabase.from("category_rules").insert({ pattern, category_id: categoryId, priority: 50 });
  }
  revalidatePath("/", "layout");
}

/** The category is already right: take it out of the queue. */
export async function confirm(formData: FormData) {
  const { supabase } = await requireMember();
  const id = String(formData.get("transaction_id"));
  if (!id) return;
  await supabase.from("transactions").update({ reviewed_at: new Date().toISOString() }).eq("transaction_id", id);
  revalidatePath("/", "layout");
}
