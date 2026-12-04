import { NextResponse } from "next/server";
import { clientKey, rateLimit, sanitizeText } from "@/lib/security";
import { hashKey, keyShapeOk } from "@/lib/licensing/keys";
import { licenseState, type LicenseRow } from "@/lib/licensing/service";
import { supabaseAdmin } from "@/lib/supabase/admin";

/**
 * Called by the EA every minute or so. POST { key, account, status, trades[] }
 * The license key proves who is calling (checked by hash), and the key must already be bound to this MT5 account.
 * Only status and trade rows are stored. No passwords or broker logins are ever sent or kept.
 */
const STATES = new Set(["running", "outside_session", "spread_too_high", "daily_limit", "license_problem", "stopped", "unknown"]);
const num = (v: unknown, dp = 5): number | null => {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) && Math.abs(n) < 1e12 ? Number(n.toFixed(dp)) : null;
};
const iso = (v: unknown): string | null => {
  const n = num(v, 0);
  if (n === null || n <= 0) return null;
  const d = new Date(n * 1000);
  const y = d.getUTCFullYear();
  return y >= 2000 && y <= 2100 ? d.toISOString() : null;
};

export async function POST(req: Request) {
  const ip = clientKey(req);
  if (!rateLimit(`rep:${ip}`, 40, 60_000)) return NextResponse.json({ ok: false, reason: "rate_limited" }, { status: 429 });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 }); }

  const key = sanitizeText(body.key, 40);
  const account = sanitizeText(body.account, 20);
  if (!keyShapeOk(key) || !/^\d{3,12}$/.test(account)) return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });

  const db = supabaseAdmin();
  const { data } = await db.from("licenses").select("*").eq("key_hash", hashKey(key)).maybeSingle();
  const lic = data as LicenseRow | null;
  if (!lic || licenseState(lic) !== "active" || lic.mt5_account !== account) return NextResponse.json({ ok: false, reason: "not_allowed" }, { status: 403 });

  const s = (body.status ?? {}) as Record<string, unknown>;
  const state = STATES.has(String(s.state)) ? String(s.state) : "unknown";
  const { error: e1 } = await db.from("ea_status").upsert({
    license_id: lic.id,
    mt5_account: account,
    broker_server: sanitizeText(s.server, 80) || null,
    company: sanitizeText(s.company, 80) || null,
    currency: sanitizeText(s.currency, 8) || null,
    balance: num(s.balance, 2),
    equity: num(s.equity, 2),
    symbol: sanitizeText(s.symbol, 20) || null,
    timeframe: sanitizeText(s.timeframe, 8) || null,
    open_positions: Math.max(0, Math.min(1000, Math.trunc(num(s.open_positions, 0) ?? 0))),
    state,
    ea_version: sanitizeText(s.version, 16) || null,
    last_seen: new Date().toISOString(),
  }, { onConflict: "license_id" });
  if (e1) return NextResponse.json({ ok: false, reason: "server_error" }, { status: 500 });

  const raw = Array.isArray(body.trades) ? body.trades.slice(0, 50) : [];
  const rows = raw.flatMap((t) => {
    const r = (t ?? {}) as Record<string, unknown>;
    const pid = num(r.position_id, 0);
    const side = r.side === "buy" || r.side === "sell" ? r.side : null;
    const open_time = iso(r.open_time);
    const open_price = num(r.open_price);
    const volume = num(r.volume, 2);
    const symbol = sanitizeText(r.symbol, 20);
    if (pid === null || pid <= 0 || !side || !open_time || open_price === null || volume === null || !symbol) return [];
    const close_time = iso(r.close_time);
    return [{
      license_id: lic.id, position_id: pid, symbol, side, volume, open_time, open_price,
      sl: num(r.sl) || null, tp: num(r.tp) || null, close_time, close_price: close_time ? num(r.close_price) : null,
      profit: close_time ? num(r.profit, 2) : null, status: close_time ? "closed" : "open", updated_at: new Date().toISOString(),
    }];
  });
  if (rows.length) {
    const { error: e2 } = await db.from("ea_trades").upsert(rows, { onConflict: "license_id,position_id" });
    if (e2) return NextResponse.json({ ok: false, reason: "server_error" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, trades: rows.length });
}
