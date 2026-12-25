import "server-only";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase/admin";
import type { ChallengeProduct, ProductType } from "./shared";

type Row = Record<string, unknown>;
const n = (v: unknown) => (v === null || v === undefined ? null : Number(v));

const map = (r: Row): ChallengeProduct => ({
  id: String(r.id), type: r.product_type as ProductType, name: String(r.name),
  accountSize: Number(r.account_size), priceUsd: Number(r.price_usd),
  phase1Target: n(r.phase1_target), phase2Target: n(r.phase2_target),
  dailyDrawdown: Number(r.daily_drawdown), maxDrawdown: Number(r.max_drawdown),
  maxTrailing: !!r.max_drawdown_trailing, consistencyPct: n(r.consistency_pct),
  minTradingDays: Number(r.min_trading_days), profitSplit: Number(r.profit_split),
  unlimitedPeriod: !!r.unlimited_period, active: !!r.active,
});

/** The catalogue from the database. Returns [] if it cannot be read, so no stale price is ever shown. */
export async function listProducts({ includeInactive = false } = {}): Promise<ChallengeProduct[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    let q = supabaseAdmin().from("challenge_products").select("*");
    if (!includeInactive) q = q.eq("active", true);
    const { data, error } = await q.order("account_size", { ascending: true });
    if (error) { console.error("listProducts", error.message); return []; }
    return (data ?? []).map(map);
  } catch (e) {
    console.error("listProducts", e);
    return [];
  }
}

/** One product that is on sale, or null. The only source of a price at checkout. */
export async function getActiveProduct(id: string): Promise<ChallengeProduct | null> {
  if (!/^[a-z0-9-]{1,40}$/.test(id) || !isSupabaseConfigured()) return null;
  const { data } = await supabaseAdmin().from("challenge_products").select("*").eq("id", id).eq("active", true).maybeSingle();
  return data ? map(data) : null;
}
