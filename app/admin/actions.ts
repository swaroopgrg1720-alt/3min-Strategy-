"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { sanitizeText } from "@/lib/security";

const str = (f: FormData, k: string, max = 200) => sanitizeText(f.get(k), max);

type Outcome = string | { info: string } | void;

/**
 * Every admin action goes through here: it re-checks the admin on the server, runs the work,
 * then returns to the page the button was on (hidden "back" field) with a green, grey or red notice.
 */
async function run(f: FormData, okMessage: string, fn: () => Promise<Outcome>): Promise<void> {
  await requireAdmin();
  let failure = "";
  let outcome = undefined as Outcome;
  try {
    outcome = await fn();
  } catch (e) {
    failure = e instanceof Error ? e.message : "Unknown error";
  }
  const raw = str(f, "back", 300);
  const u = new URL(raw.startsWith("/admin") && !raw.startsWith("//") ? raw : "/admin", "http://local");
  ["ok", "info", "error", "t"].forEach((k) => u.searchParams.delete(k));
  if (failure) u.searchParams.set("error", failure.slice(0, 300));
  else if (typeof outcome === "object" && outcome !== null) u.searchParams.set("info", outcome.info);
  else u.searchParams.set("ok", typeof outcome === "string" ? outcome : okMessage);
  u.searchParams.set("t", String(Date.now())); // lets open menus close after an action
  revalidatePath("/admin", "layout");
  redirect(u.pathname + u.search);
}

/* ───────── Support ───────── */

export async function setTicketStatusAction(f: FormData) {
  await run(f, "Ticket updated.", async () => {
    const status = str(f, "status", 10);
    if (!["open", "answered", "closed"].includes(status)) throw new Error("Invalid status.");
    const { error } = await supabaseAdmin().from("support_tickets").update({ status }).eq("id", str(f, "id", 60));
    if (error) throw new Error(error.message);
  });
}
