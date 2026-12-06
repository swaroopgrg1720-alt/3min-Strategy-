import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/chat/server";
import { MACRO_LIMITS } from "@/lib/chat/macros";
import { sanitizeText } from "@/lib/security";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
const COLS = "id,title,body,category,updated_at";

/** Admin: all saved replies, grouped by category in the app. */
export async function GET() {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { data, error } = await supabaseAdmin().from("chat_macros").select(COLS).order("category", { ascending: true }).order("title", { ascending: true }).limit(500);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ macros: data ?? [] });
}

/** Admin: add a saved reply, or several starter replies at once (json.bulk). */
export async function POST(req: Request) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const json = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const db = supabaseAdmin();
  if (Array.isArray(json.bulk)) {
    const rows = (json.bulk as unknown[]).slice(0, 50).map((r) => clean(r)).filter((r): r is NonNullable<ReturnType<typeof clean>> => r !== null);
    if (!rows.length) return NextResponse.json({ error: "Nothing to add." }, { status: 400 });
    const { error } = await db.from("chat_macros").insert(rows);
    return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ added: rows.length });
  }
  const row = clean(json);
  if (!row) return NextResponse.json({ error: "Add a title and a reply." }, { status: 400 });
  const { data, error } = await db.from("chat_macros").insert(row).select(COLS).single();
  return error || !data ? NextResponse.json({ error: error?.message ?? "Could not save." }, { status: 500 }) : NextResponse.json({ macro: data });
}

function clean(v: unknown): { title: string; body: string; category: string } | null {
  const o = (v ?? {}) as Record<string, unknown>;
  const title = sanitizeText(o.title, MACRO_LIMITS.title);
  const body = sanitizeText(o.body, MACRO_LIMITS.body);
  const category = sanitizeText(o.category, MACRO_LIMITS.category) || "General";
  return title && body ? { title, body, category } : null;
}
