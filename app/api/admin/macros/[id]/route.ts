import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/chat/server";
import { MACRO_LIMITS } from "@/lib/chat/macros";
import { sanitizeText } from "@/lib/security";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };
const okId = (id: string) => /^[0-9a-f-]{36}$/i.test(id);

/** Admin: edit a saved reply. */
export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  if (!okId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const o = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if ("title" in o) { const t = sanitizeText(o.title, MACRO_LIMITS.title); if (!t) return NextResponse.json({ error: "Add a title." }, { status: 400 }); patch.title = t; }
  if ("body" in o) { const b = sanitizeText(o.body, MACRO_LIMITS.body); if (!b) return NextResponse.json({ error: "Add the reply text." }, { status: 400 }); patch.body = b; }
  if ("category" in o) patch.category = sanitizeText(o.category, MACRO_LIMITS.category) || "General";
  const { error } = await supabaseAdmin().from("chat_macros").update(patch).eq("id", id);
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ ok: true });
}

/** Admin: delete a saved reply. */
export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  if (!okId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { error } = await supabaseAdmin().from("chat_macros").delete().eq("id", id);
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ ok: true });
}
