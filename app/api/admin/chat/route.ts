import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/chat/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const COLS = "id,name,email,user_id,subject,status,snoozed_until,closed_at,assistant,last_message_at,last_message_preview,unread_admin,created_at";

/** Admin: the list of conversations, newest first. */
// Same region as the Supabase database (Sydney): each query is a short hop, not a trip across the world.
export const preferredRegion = "syd1";

export async function GET() {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { data, error } = await supabaseAdmin().from("chat_threads").select(COLS).order("last_message_at", { ascending: false }).limit(300);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ threads: data ?? [] });
}
