import { NextResponse } from "next/server";
import { MAX_BODY, isAdminRequest, notifyVisitor, preview, type ThreadRow } from "@/lib/chat/server";
import { sanitizeText } from "@/lib/security";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };
const okId = (id: string) => /^[0-9a-f-]{36}$/i.test(id);
const DETAIL = "id,name,email,user_id,subject,status,snoozed_until,closed_at,assistant,created_at,last_message_at,unread_admin";
const ASSIST_KEYS = ["auto", "human", "sales", "setup", "accounts"] as const;

async function guard(id: string) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!okId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return null;
}

/** Admin: one conversation with its messages and internal notes. Opening it marks it as read. */
// Same region as the Supabase database (Sydney): each query is a short hop, not a trip across the world.
export const preferredRegion = "syd1";

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const denied = await guard(id); if (denied) return denied;
  const db = supabaseAdmin();
  const [t, m, n] = await Promise.all([
    db.from("chat_threads").select(DETAIL).eq("id", id).maybeSingle(),
    db.from("chat_messages").select("*").eq("thread_id", id).order("created_at", { ascending: true }).limit(1000),
    db.from("chat_notes").select("id,body,created_at").eq("thread_id", id).order("created_at", { ascending: true }).limit(300),
  ]);
  if (!t.data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await db.from("chat_threads").update({ unread_admin: 0 }).eq("id", id);
  return NextResponse.json({ thread: t.data, messages: m.data ?? [], notes: n.data ?? [] });
}

/** Admin: reply to the visitor, or add an internal note (json.kind === "note"). */
export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  const denied = await guard(id); if (denied) return denied;
  const json = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const body = sanitizeText(json.body, MAX_BODY);
  if (!body) return NextResponse.json({ error: json.kind === "note" ? "Write a note first." : "Write a reply first." }, { status: 400 });
  const db = supabaseAdmin();
  const { data: thread } = await db.from("chat_threads").select("*").eq("id", id).maybeSingle();
  if (!thread) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (json.kind === "note") {
    const note = await db.from("chat_notes").insert({ thread_id: id, body }).select("id,body,created_at").single();
    if (note.error || !note.data) return NextResponse.json({ error: note.error?.message ?? "Could not save the note." }, { status: 500 });
    return NextResponse.json({ note: note.data });
  }

  const msg = await db.from("chat_messages").insert({ thread_id: id, sender: "agent", body }).select("id,sender,body,created_at").single();
  if (msg.error || !msg.data) return NextResponse.json({ error: msg.error?.message ?? "Could not send." }, { status: 500 });
  // A human reply takes the conversation over from the AI assistants.
  await db.from("chat_threads").update({
    last_message_at: msg.data.created_at, last_message_preview: preview(`You: ${body}`), unread_visitor: ((thread as ThreadRow).unread_visitor ?? 0) + 1,
    unread_admin: 0, snoozed_until: null,
  }).eq("id", id);
  await notifyVisitor(thread as ThreadRow, body).catch((e) => console.error("notifyVisitor", e));
  return NextResponse.json({ message: msg.data });
}

/** Admin: change status (open | closed), snooze (ISO time or null), or the assistant. */
export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const denied = await guard(id); if (denied) return denied;
  const json = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const patch: Record<string, unknown> = {};

  if ("status" in json) {
    if (json.status !== "open" && json.status !== "closed") return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    patch.status = json.status;
    patch.closed_at = json.status === "closed" ? new Date().toISOString() : null;
    if (json.status === "open") patch.snoozed_until = null;
  }
  if ("snoozed_until" in json) {
    if (json.snoozed_until === null) patch.snoozed_until = null;
    else {
      const t = typeof json.snoozed_until === "string" ? Date.parse(json.snoozed_until) : NaN;
      if (!Number.isFinite(t) || t <= Date.now() || t > Date.now() + 90 * 86_400_000) return NextResponse.json({ error: "Choose a time in the future." }, { status: 400 });
      patch.snoozed_until = new Date(t).toISOString();
      patch.status = "open";
    }
  }
  if ("assistant" in json) {
    if (!ASSIST_KEYS.includes(json.assistant as (typeof ASSIST_KEYS)[number])) return NextResponse.json({ error: "Invalid assistant" }, { status: 400 });
    patch.assistant = json.assistant;
  }
  if ("subject" in json) {
    const subject = typeof json.subject === "string" ? sanitizeText(json.subject, 120) : "";
    patch.subject = subject || null;
  }
  if (json.mark_unread === true) patch.unread_admin = 1;
  if (Object.keys(patch).length === 0) return NextResponse.json({ error: "Nothing to change." }, { status: 400 });

  const { error } = await supabaseAdmin().from("chat_threads").update(patch).eq("id", id);
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ ok: true });
}

/** Admin: delete a conversation and all its messages and notes. */
export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const denied = await guard(id); if (denied) return denied;
  const { error } = await supabaseAdmin().from("chat_threads").delete().eq("id", id);
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ ok: true });
}

