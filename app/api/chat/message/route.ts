import { after, NextResponse } from "next/server";
import { MAX_BODY, hashToken, newToken, notifyAdmin, preview, visitorOf, visitorThread, type ThreadRow } from "@/lib/chat/server";
import { ACK, faqAnswer } from "@/lib/chat/autoreply";
import { aiReply, pickAssistant, type AssistantKey } from "@/lib/chat/assistants";
import { clientKey, isValidEmail, rateLimit, sanitizeText } from "@/lib/security";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase/admin";

// Same region as the Supabase database (Sydney): each query is a short hop, not a trip across the world.
export const preferredRegion = "syd1";
export const dynamic = "force-dynamic";

type Db = ReturnType<typeof supabaseAdmin>;

/**
 * A visitor sends a message. With thread_id it goes into that conversation; without it, a new conversation is started
 * (optional subject) and its private token is returned for the browser to keep.
 *
 * The reply is sent as soon as the message is saved. The automatic reply and the admin email run after that, so the
 * visitor never waits for them. The visitor's app picks up an automatic reply on its next quick check.
 */
export async function POST(req: Request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Chat is not available right now." }, { status: 503 });
  if (!rateLimit(`chat-post:${clientKey(req)}`, 12, 60_000)) return NextResponse.json({ error: "You are sending messages too fast. Please wait a moment." }, { status: 429 });

  let json: Record<string, unknown>;
  try { json = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const body = sanitizeText(json.body, MAX_BODY);
  if (!body) return NextResponse.json({ error: "Write a message first." }, { status: 400 });

  const db = supabaseAdmin();
  const v = await visitorOf(req);
  const threadId = typeof json.thread_id === "string" ? json.thread_id : "";
  let thread: ThreadRow | null = null;
  let token = "";

  if (threadId) {
    thread = await visitorThread(v, threadId);
    if (!thread) return NextResponse.json({ error: "This conversation could not be found." }, { status: 404 });
    // Slow abuse guard: at most 40 visitor messages per conversation per hour.
    const since = new Date(Date.now() - 3_600_000).toISOString();
    const { count } = await db.from("chat_messages").select("id", { count: "exact", head: true }).eq("thread_id", thread.id).eq("sender", "visitor").gt("created_at", since);
    if ((count ?? 0) >= 40) return NextResponse.json({ error: "Message limit reached for now. Please try again later." }, { status: 429 });
  } else {
    const email = sanitizeText(json.email, 254).toLowerCase();
    if (email && !isValidEmail(email)) return NextResponse.json({ error: "That email address does not look right." }, { status: 400 });
    // Each browser may hold up to 30 open conversations; beyond that, ask them to reuse one.
    if (v.tokens.length >= 30) return NextResponse.json({ error: "You have many conversations open. Please reuse one of them." }, { status: 400 });
    token = newToken();
    const row = {
      token_hash: hashToken(token), subject: sanitizeText(json.subject, 120) || null,
      name: sanitizeText(json.name, 60) || null, email: v.userEmail?.toLowerCase() || email || null,
    };
    // Until migration 013 runs, an account can own only one conversation: a second one is kept without the account link.
    let ins = await db.from("chat_threads").insert({ ...row, user_id: v.userId }).select("*").single();
    if ((ins.error || !ins.data) && v.userId) ins = await db.from("chat_threads").insert({ ...row, user_id: null }).select("*").single();
    if (ins.error || !ins.data) return NextResponse.json({ error: "Could not start the chat. Please try again." }, { status: 500 });
    thread = ins.data as ThreadRow;
  }

  // The database stamps the time, so every message in a conversation shares one clock.
  const msg = await db.from("chat_messages").insert({ thread_id: thread.id, sender: "visitor", body }).select("id,sender,body,created_at").single();
  if (msg.error || !msg.data) return NextResponse.json({ error: "Message not sent. Please try again." }, { status: 500 });

  // Quick single update so the conversation list is right on the visitor's next check.
  await db.from("chat_threads").update({
    status: "open", snoozed_until: null, last_message_at: msg.data.created_at, last_message_preview: preview(body), unread_admin: (thread.unread_admin ?? 0) + 1, last_visitor_seen_at: new Date().toISOString(),
  }).eq("id", thread.id);

  const current = thread;
  after(() => followUp(db, current, body));

  return NextResponse.json({ message: msg.data, thread: { id: thread.id, subject: thread.subject }, thread_id: thread.id, ...(token ? { token } : {}) });
}

/** Work that happens after the visitor has their "sent" reply: the automatic answer and the admin email, side by side. */
async function followUp(db: Db, thread: ThreadRow, body: string) {
  await Promise.all([
    autoReply(db, thread, body).catch((e) => console.error("autoreply", e)),
    notifyAdmin(thread, body).catch((e) => console.error("notifyAdmin", e)),
  ]);
}

/** Automatic reply: only when no human has answered in the last 3 hours, and the conversation has not been set to "Human only". */
async function autoReply(db: Db, thread: ThreadRow, body: string) {
  const since = new Date(Date.now() - 3 * 3_600_000).toISOString();
  const { data: agents } = await db.from("chat_messages").select("*").eq("thread_id", thread.id).eq("sender", "agent").gt("created_at", since).order("created_at", { ascending: false }).limit(20);
  const list = (agents ?? []) as { body: string; is_auto?: boolean }[];
  const humanActive = list.some((m) => m.is_auto === false);
  const assistant = (thread as ThreadRow & { assistant?: string }).assistant ?? "auto";
  if (humanActive || assistant === "human") return;

  const key: AssistantKey = assistant === "sales" || assistant === "setup" || assistant === "accounts" ? assistant : pickAssistant(body);
  // Cap AI replies per conversation per day, so one chat cannot run up costs.
  const dayAgo = new Date(Date.now() - 86_400_000).toISOString();
  const [{ count: aiToday }, { data: recent }] = await Promise.all([
    db.from("chat_messages").select("id", { count: "exact", head: true }).eq("thread_id", thread.id).eq("is_auto", true).gt("created_at", dayAgo),
    db.from("chat_messages").select("sender,body").eq("thread_id", thread.id).order("created_at", { ascending: false }).limit(12),
  ]);
  const history = ((recent ?? []) as { sender: string; body: string }[]).reverse().map((m) => ({ role: m.sender === "visitor" ? "user" as const : "assistant" as const, content: m.body }));
  const ai = (aiToday ?? 0) < 200 ? await aiReply(key, history) : null;
  const answer = ai ?? (faqAnswer(body) || (list.length === 0 ? ACK : null));
  const reply = answer && (list.some((m) => m.body === answer) ? null : answer);
  if (!reply) return;

  const row = { thread_id: thread.id, sender: "agent", body: reply, is_auto: true, assistant: ai ? key : null };
  const r = await db.from("chat_messages").insert(row).select("id").single();
  if (r.error) await db.from("chat_messages").insert({ thread_id: thread.id, sender: "agent", body: reply });
}
