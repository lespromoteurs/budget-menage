import { redirect } from "next/navigation";
import { supabaseServer } from "./supabase";

/** Returns a Supabase client for a signed-in, allowed member, or redirects to /login. */
export async function requireMember() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");
  const { data: allowed } = await supabase.rpc("is_app_user");
  if (!allowed) redirect("/login?e=refuse");
  return { supabase, user: data.user };
}
