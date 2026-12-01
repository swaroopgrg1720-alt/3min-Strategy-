"use server";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";

/** Saves the customer's own details to their account profile. Only the signed-in user can change their own. */
export async function saveProfile(formData: FormData) {
  const user = await getUser();
  if (!user?.email) redirect("/login");
  const clean = (k: string, max: number) => String(formData.get(k) ?? "").trim().slice(0, max);
  const fullName = clean("full_name", 60);
  const phone = clean("phone", 20);
  const country = clean("country", 60);
  if (fullName && fullName.length < 2) redirect("/dashboard/settings?tab=account&err=name");
  if (phone && !/^\+?[0-9 ()-]{6,20}$/.test(phone)) redirect("/dashboard/settings?tab=account&err=phone");

  const sb = await supabaseServer();
  const { error } = await sb.auth.updateUser({ data: { full_name: fullName, phone, country } });
  if (error) redirect("/dashboard/settings?tab=account&err=save");
  redirect("/dashboard/settings?tab=account&saved=1");
}
