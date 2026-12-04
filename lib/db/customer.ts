import "server-only";
import { supabaseServer } from "@/lib/supabase/server";
import { licenseState } from "@/lib/licensing/service";

export interface CustomerLicense {
  id: string; license_ref: string; plan: "monthly" | "lifetime"; expiration_date: string | null;
  status: "active" | "suspended" | "revoked"; mt5_account: string | null; activation_status: string; start_date: string;
}

/** Reads through the user's own session, so RLS guarantees they only see their own rows. */
export async function myLicenses() {
  const { data } = await (await supabaseServer()).from("licenses")
    .select("id,license_ref,plan,expiration_date,status,mt5_account,activation_status,start_date").order("created_at", { ascending: false });
  return ((data ?? []) as CustomerLicense[]).map((l) => ({ ...l, state: licenseState(l) }));
}

/** The EA version customers currently download (read-only, server side). */
export async function currentProduct(): Promise<{ version: string; release_notes: string | null; created_at: string | null } | null> {
  try {
    const { supabaseAdmin } = await import("@/lib/supabase/admin");
    const { data } = await supabaseAdmin().from("products").select("*").eq("is_current", true).maybeSingle();
    return data ? { version: data.version, release_notes: data.release_notes ?? null, created_at: data.created_at ?? null } : null;
  } catch { return null; }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: string) => UUID.test(v);

export type CustomerLicenseFull = CustomerLicense & { activated_at: string | null; last_validated_at: string | null; state: ReturnType<typeof licenseState> };

/** One of the signed-in customer's licenses with activity details (RLS limits it to their own). */
export async function myLicenseById(id: string): Promise<CustomerLicenseFull | null> {
  if (!isUuid(id)) return null;
  const { data } = await (await supabaseServer()).from("licenses")
    .select("id,license_ref,plan,expiration_date,status,mt5_account,activation_status,start_date,activated_at").eq("id", id).maybeSingle();
  if (!data) return null;
  // Customers may not read last_validated_at directly (column-level grant), so read it on the server now that ownership is proven.
  let last: string | null = null;
  try {
    const { supabaseAdmin } = await import("@/lib/supabase/admin");
    const r = await supabaseAdmin().from("licenses").select("last_validated_at").eq("id", id).maybeSingle();
    last = (r.data?.last_validated_at as string | null) ?? null;
  } catch { /* optional detail */ }
  const l = { ...(data as CustomerLicense & { activated_at: string | null }), last_validated_at: last };
  return { ...l, state: licenseState(l) };
}

export interface PaymentRow { order_id: string; plan: string; amount_usd: number | string; coin: string; network: string; order_status: string; created_at: string; confirmed_at: string | null }

/** Paid orders that created or renewed this license. */
export async function licensePayments(id: string): Promise<PaymentRow[]> {
  if (!isUuid(id)) return [];
  const db = await supabaseServer();
  const cols = "order_id,plan,amount_usd,coin,network,order_status,created_at,confirmed_at";
  const states = ["confirmed", "refunded", "payment_detected"];
  let r = await db.from("orders").select(cols).or(`license_id.eq.${id},renew_license_id.eq.${id}`).in("order_status", states).order("created_at", { ascending: false }).limit(20);
  if (r.error) r = await db.from("orders").select(cols).eq("license_id", id).in("order_status", states).order("created_at", { ascending: false }).limit(20);
  return (r.data ?? []) as PaymentRow[];
}

export interface IndicatorAccess {
  id: string; order_id: string; tv_username: string; plan: "monthly" | "lifetime"; months: number;
  status: "pending" | "active" | "revoked"; expires_at: string | null; granted_at: string | null; created_at: string;
  state: "pending" | "active" | "expired" | "revoked";
}

/** The signed-in customer's TradingView indicator access rows (RLS limits them to their own). */
export async function myIndicatorAccess(): Promise<IndicatorAccess[]> {
  const { data } = await (await supabaseServer()).from("indicator_access")
    .select("id,order_id,tv_username,plan,months,status,expires_at,granted_at,created_at").order("created_at", { ascending: false });
  return ((data ?? []) as Omit<IndicatorAccess, "state">[]).map((a) => ({
    ...a,
    state: a.status === "active" && a.expires_at && Date.parse(a.expires_at) < Date.now() ? "expired" : a.status,
  }));
}

export interface PaymentView {
  order_id: string; product: string; plan: string; amount_usd: number | string; coin: string | null; network: string | null;
  order_status: string; created_at: string; confirmed_at: string | null; tv_username: string | null; months: number | null;
}

/** The signed-in customer's own payments. The email comes from the verified session, never from the URL. */
export async function myPayments(email: string): Promise<PaymentView[]> {
  if (!email) return [];
  try {
    const { supabaseAdmin } = await import("@/lib/supabase/admin");
    const { data } = await supabaseAdmin().from("orders")
      .select("order_id,product,plan,amount_usd,coin,network,order_status,created_at,confirmed_at,tv_username,months")
      .ilike("customer_email", email.replace(/[%_\\]/g, "\\$&"))
      .order("created_at", { ascending: false }).limit(50);
    return (data ?? []) as PaymentView[];
  } catch { return []; }
}

export interface BotStatus {
  license_id: string; license_ref: string; mt5_account: string | null; broker_server: string | null; company: string | null;
  currency: string | null; balance: number | null; equity: number | null; symbol: string | null; timeframe: string | null;
  open_positions: number; state: string; ea_version: string | null; last_seen: string | null;
}
export interface BotTrade {
  position_id: number; symbol: string; side: "buy" | "sell"; volume: number; open_time: string; open_price: number;
  sl: number | null; tp: number | null; close_time: string | null; close_price: number | null; profit: number | null; status: "open" | "closed";
}

/** Live EA status and recent trades for the signed-in customer's licenses. Ownership is proven through their own session first. */
export async function myBot(): Promise<{ bots: (BotStatus & { trades: BotTrade[] })[]; licenses: number }> {
  const owned = await myLicenses();
  if (!owned.length) return { bots: [], licenses: 0 };
  const ids = owned.map((l) => l.id);
  const { supabaseAdmin } = await import("@/lib/supabase/admin");
  const db = supabaseAdmin();
  const [st, tr] = await Promise.all([
    db.from("ea_status").select("*").in("license_id", ids),
    db.from("ea_trades").select("license_id,position_id,symbol,side,volume,open_time,open_price,sl,tp,close_time,close_price,profit,status").in("license_id", ids).order("open_time", { ascending: false }).limit(300),
  ]);
  const n = (v: unknown) => (v === null || v === undefined ? null : Number(v));
  const trades = (tr.data ?? []) as (BotTrade & { license_id: string })[];
  const bots = (st.data ?? []).map((s) => {
    const l = owned.find((x) => x.id === s.license_id)!;
    return {
      license_id: s.license_id, license_ref: l.license_ref, mt5_account: s.mt5_account, broker_server: s.broker_server, company: s.company,
      currency: s.currency, balance: n(s.balance), equity: n(s.equity), symbol: s.symbol, timeframe: s.timeframe,
      open_positions: s.open_positions, state: s.state, ea_version: s.ea_version, last_seen: s.last_seen,
      trades: trades.filter((t) => t.license_id === s.license_id).slice(0, 100).map((t) => ({
        ...t, volume: Number(t.volume), open_price: Number(t.open_price), sl: n(t.sl), tp: n(t.tp), close_price: n(t.close_price), profit: n(t.profit), position_id: Number(t.position_id),
      })),
    };
  });
  return { bots, licenses: owned.length };
}
