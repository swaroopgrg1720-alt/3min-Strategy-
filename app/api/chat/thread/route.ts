import { after, NextResponse } from "next/server";
import { visitorOf, visitorThread } from "@/lib/chat/server";
import { clientKey, rateLimit } from "@/lib/security";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase/admin";

// Same region as the Supabase database (Sydney), so each quick check is fast.
export const preferredRegion = "syd1";
export const dynamic = "force-dynamic";

/**
 * One conversation's messages. ?id=<conversation> is required. ?after=<iso time> returns only newer messages.
 * ?open=1 means the conversation is on screen (marks agent messages as read); without it the call returns no messages.
 */
export async function GET(req: Request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ available: false });
  if (!rateLimit(`chat-get:${clientKey(req)}`, 240, 60_000)) return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  const url = new URL(req.url);
  const v = await visitorOf(req);
  const base = { available: true, signedIn: !!v.userEmail, email: v.userEmail };
  const thread = await visitorThread(v, url.searchParams.get("id") ?? "");
  if (!thread) return NextResponse.json({ ...base, thread: null, messages: [], unread: 0 }, { status: 404 });

  const db = supabaseAdmin();
  const open = url.searchParams.get("open") === "1";
  const newerThan = url.searchParams.get("after");
  let q = db.from("chat_messages").select("*").eq("thread_id", thread.id).order("created_at", { ascending: true }).limit(500);
  if (newerThan && !Number.isNaN(Date.parse(newerThan))) q = q.gt("created_at", newerThan);
  const { data } = open ? await q : { data: [] as { id: string; sender: string; body: string; created_at: string; is_auto?: boolean }[] };

  let unread = thread.unread_visitor;
  if (open) {
    unread = 0;
    // Write only when something changed or the last write is old, so quick checks stay light on the database.
    const seenAge = thread.last_visitor_seen_at ? Date.now() - Date.parse(thread.last_visitor_seen_at) : Infinity;
    if (thread.unread_visitor > 0 || seenAge > 20_000) {
      const seenAt = new Date().toISOString();
      after(async () => {
        await db.from("chat_threads").update({ unread_visitor: 0, last_visitor_seen_at: seenAt }).eq("id", thread.id);
      });
    }
  }
  return NextResponse.json({ ...base, thread: { id: thread.id, subject: thread.subject, status: thread.status }, messages: data ?? [], unread });
}
