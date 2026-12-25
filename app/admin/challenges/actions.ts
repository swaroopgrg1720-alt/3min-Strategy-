"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";

/** Changes one product's price and whether it is on sale. Admin only, and every change is recorded. */
export async function saveProductAction(f: FormData) {
  const admin = await requireAdmin();
  const id = String(f.get("id") ?? "").slice(0, 40);
  const raw = String(f.get("price") ?? "").trim();
  const active = f.get("active") === "on";
  const done = (kind: "ok" | "error", msg: string): never => redirect(`/admin/challenges?${kind}=${encodeURIComponent(msg)}`);

  if (!/^\d{1,6}(\.\d{1,2})?$/.test(raw) || Number(raw) <= 0) done("error", "Enter a price above 0, with at most two decimals.");
  const price = Number(raw);
  const db = supabaseAdmin();
  const { data: old } = await db.from("challenge_products").select("price_usd,active").eq("id", id).maybeSingle();
  if (!old) done("error", "Product not found.");
  if (Number(old!.price_usd) === price && old!.active === active) done("ok", "No change.");

  const { error } = await db.from("challenge_products").update({ price_usd: price, active, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) done("error", "Could not save.");
  const log = await db.from("challenge_product_changes").insert({ product_id: id, admin_email: admin.email!, old_price: old!.price_usd, new_price: price, old_active: old!.active, new_active: active });
  if (log.error) console.error("price change log", log.error.message);
  revalidatePath("/admin/challenges");
  done("ok", `Saved ${id}.`);
}
