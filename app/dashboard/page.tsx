import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/ui";
import { OpenChatButton } from "@/components/dashboard/OpenChatButton";

export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireUser();
  const name = (user.email ?? "").split("@")[0] || "there";
  return (
    <>
      <PageHeader title={`Welcome, ${name}`} text="Your VEYRA FUNDING account." />
      <section className="rounded-2xl border border-line bg-bg p-6">
        <h2 className="font-display text-lg font-semibold">No challenges yet</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">Challenge purchases are not open. When they are, your challenges, simulated accounts, limits and payouts will show here.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/challenges" className="inline-flex min-h-[46px] items-center rounded-full bg-accent px-5 text-sm font-semibold text-bg">See the challenges</Link>
          <Link href="/trading-rules" className="inline-flex min-h-[46px] items-center rounded-full border border-line px-5 text-sm font-semibold">Trading rules</Link>
          <OpenChatButton className="inline-flex min-h-[46px] items-center rounded-full border border-line px-5 text-sm font-semibold">Chat with support</OpenChatButton>
        </div>
      </section>
    </>
  );
}
