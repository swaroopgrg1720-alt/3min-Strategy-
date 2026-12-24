import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getUser } from "@/lib/auth";
import { getActiveProduct } from "@/lib/challenges/db";
import { clientKey, rateLimit } from "@/lib/security";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const preferredRegion = "syd1";

/**
 * DEVELOPMENT PLACEHOLDER. Saves what a signed-in customer picked, marked "not_paid".
 * No payment is taken and no trading account is created.
 * Only the product id is read from the browser; the price always comes from the database.
 */
export async function POST(req: Request) {
  if (!rateLimit(`challenge-order:${clientKey(req)}`, 10, 60_000)) return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  const user = await getUser().catch(() => null);
  if (!user?.email) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });

  let body: { productId?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const product = typeof body?.productId === "string" ? await getActiveProduct(body.productId) : null;
  if (!product) return NextResponse.json({ error: "That product is not available." }, { status: 404 });

  const db = supabaseAdmin();
  const open = () => db.from("challenge_orders").select("ref,price_usd").eq("user_id", user.id).eq("product_id", product.id).eq("status", "not_paid").maybeSingle();
  const existing = (await open()).data;
  if (existing) {
    // Keep the saved price in step with the catalogue: nothing has been paid on it.
    if (Number(existing.price_usd) !== product.priceUsd) await db.from("challenge_orders").update({ price_usd: product.priceUsd }).eq("ref", existing.ref);
    return NextResponse.json({ ref: existing.ref, priceUsd: product.priceUsd, paid: false });
  }
  const ref = `VY-${randomBytes(5).toString("hex").toUpperCase()}`;
  const { error } = await db.from("challenge_orders").insert({ ref, user_id: user.id, customer_email: user.email.toLowerCase(), product_id: product.id, price_usd: product.priceUsd });
  if (error) {
    const again = (await open()).data; // two clicks at once
    if (again) return NextResponse.json({ ref: again.ref, priceUsd: product.priceUsd, paid: false });
    console.error("challenge order", error.message);
    return NextResponse.json({ error: "Could not save your selection. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ref, priceUsd: product.priceUsd, paid: false });
}
