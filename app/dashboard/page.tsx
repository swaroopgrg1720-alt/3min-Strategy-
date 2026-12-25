import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { usd } from "@/lib/challenges/shared";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { PageHeader } from "@/components/dashboard/ui";
import { OpenChatButton } from "@/components/dashboard/OpenChatButton";

export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireUser();
  const name = (user.email ?? "").split("@")[0] || "there";
  // Only this customer's rows.
  const { data: saved } = await supabaseAdmin().from("challenge_orders").select("ref,price_usd,product_id,challenge_products(name,account_size)")
    .eq("user_id", user.id).eq("status", "not_paid").order("created_at", { ascending: false });
  return (
    <>
      <PageHeader title={`Welcome, ${name}`} text="Your VEYRA FUNDING account." />
      <section className="rounded-2xl border border-line bg-bg p-6">
        <h2 className="font-display text-lg font-semibold">No challenges yet</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">Payments are not open yet. When they are, your challenges, simulated accounts, limits and payouts will show here.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/challenges" className="inline-flex min-h-[46px] items-center rounded-full bg-accent px-5 text-sm font-semibold text-bg">See the challenges</Link>
          <Link href="/trading-rules" className="inline-flex min-h-[46px] items-center rounded-full border border-line px-5 text-sm font-semibold">Trading rules</Link>
          <OpenChatButton className="inline-flex min-h-[46px] items-center rounded-full border border-line px-5 text-sm font-semibold">Chat with support</OpenChatButton>
        </div>
      </section>
      {!!saved?.length && (
        <section className="mt-5 rounded-2xl border border-line bg-bg p-6">
          <h2 className="font-display text-lg font-semibold">Saved selections</h2>
          <ul className="mt-3 divide-y divide-line text-sm">
            {saved.map((s) => {
              const p = s.challenge_products as unknown as { name: string; account_size: number } | null;
              return (
                <li key={s.ref} className="flex justify-between gap-4 py-3">
                  <span>{p ? `${p.name}, ${usd(Number(p.account_size))}` : s.product_id}<span className="block text-xs text-muted">{s.ref} · Not paid</span></span>
                  <span className="font-semibold">{usd(Number(s.price_usd))}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
