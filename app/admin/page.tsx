import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { PageHead, Stat } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  await requireAdmin();
  const db = supabaseAdmin();
  const [onSale, selections, tickets] = await Promise.all([
    db.from("challenge_products").select("id", { count: "exact", head: true }).eq("active", true),
    db.from("challenge_orders").select("id", { count: "exact", head: true }).eq("status", "not_paid"),
    db.from("support_tickets").select("id", { count: "exact", head: true }).eq("status", "open"),
  ]);
  const dbError = onSale.error || selections.error || tickets.error;
  const open = tickets.count ?? 0;

  return (
    <>
      <PageHead eyebrow="Overview" title="Business overview" text="Challenges, customers and support. Payments are not connected yet.">
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/chat" className="btn btn-ghost !min-h-[42px] !py-2 !text-sm">Open live chat</Link>
          <Link href="/admin/challenges" className="btn btn-primary !min-h-[42px] !py-2 !text-sm">Manage prices</Link>
        </div>
      </PageHead>
      {dbError && <p role="alert" className="mb-6 rounded-2xl border border-red-400/40 bg-red-400/10 p-4 text-sm text-red-300">Could not load some figures. Try again.</p>}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        <Stat icon="orders" label="Challenges on sale" value={onSale.count ?? 0} />
        <Stat icon="people" label="Unpaid selections" value={selections.count ?? 0} />
        <Stat icon="chat" label="Open tickets" value={open} tone={open ? "warn" : "neutral"} />
      </div>
    </>
  );
}
