import { NextResponse } from "next/server";
import { visitorOf, visitorThreads } from "@/lib/chat/server";
import { clientKey, rateLimit } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/supabase/admin";

// Same region as the Supabase database (Sydney), so the conversation list loads quickly.
export const preferredRegion = "syd1";
export const dynamic = "force-dynamic";

/** Every conversation this visitor has, newest first. Used for the Messages list. */
export async function GET(req: Request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ available: false });
  if (!rateLimit(`chat-list:${clientKey(req)}`, 120, 60_000)) return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  const v = await visitorOf(req);
  const threads = await visitorThreads(v);
  const list = threads.map((t) => ({
    id: t.id, subject: t.subject, name: t.name, status: t.status, last_message_at: t.last_message_at,
    last_message_preview: t.last_message_preview, unread_visitor: t.unread_visitor, created_at: t.created_at,
  }));
  return NextResponse.json({
    available: true, signedIn: !!v.userEmail, email: v.userEmail,
    threads: list, unread: list.reduce((n, t) => n + (t.unread_visitor ?? 0), 0),
  });
}
