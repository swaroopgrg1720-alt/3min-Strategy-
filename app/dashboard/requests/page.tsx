import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { myIndicatorAccess } from "@/lib/db/customer";
import { PageHeader, dmy } from "@/components/dashboard/ui";
import { CopyButton } from "@/components/dashboard/CopyButton";
import { RequestStatus, requestNo } from "@/components/dashboard/RequestStatus";

export const dynamic = "force-dynamic";

const NOTE: Record<string, string> = {
  pending: "We are adding your username to the indicator. This is done by hand after payment is confirmed.",
  active: "Access is approved. Open TradingView and add the indicator from Invite-only scripts.",
  revoked: "This access was removed. Contact support if you think this is a mistake.",
  expired: "This access has ended. Renew from the indicator page to continue.",
};

export default async function Page() {
  await requireUser();
  const rows = await myIndicatorAccess();
  const count = (s: string) => rows.filter((r) => r.state === s).length;
  return (
    <>
      <PageHeader title="TradingView requests" text="Every indicator request you have made, and its current status.">
        <Link href="/dashboard/indicator" className="inline-flex min-h-[40px] items-center rounded-full border border-line px-4 text-sm font-semibold active:bg-forest/40">Indicator</Link>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {([["Pending", "pending", "text-orange-300"], ["Approved", "active", "text-emerald-300"], ["Rejected", "revoked", "text-red-300"], ["Expired", "expired", "text-muted"]] as const).map(([label, key, tone]) => (
          <div key={key} className="rounded-2xl border border-line bg-bg p-4">
            <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
            <p className={`mt-1 font-display text-2xl font-bold ${tone}`}>{count(key)}</p>
          </div>
        ))}
      </div>

      {rows.length === 0 ? (
        <section className="mt-6 rounded-2xl border border-dashed border-line bg-bg p-8 text-center">
          <p className="font-display text-lg font-semibold">No requests yet</p>
          <p className="mt-1 text-sm text-muted">When you buy the indicator, your request appears here.</p>
          <Link href="/dashboard/renew?product=indicator" className="mt-5 inline-flex min-h-[46px] items-center rounded-full bg-accent px-6 text-sm font-semibold text-bg">Buy the indicator</Link>
        </section>
      ) : (
        <ul className="mt-6 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-2xl border border-line bg-bg p-5 transition hover:border-accent/30">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-muted">Request {requestNo(r.id)}</p>
                  <p className="mt-1 break-all font-display text-lg font-semibold">@{r.tv_username}</p>
                </div>
                <RequestStatus state={r.state} />
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <div><dt className="text-muted">Requested</dt><dd className="font-medium">{dmy(r.created_at)}</dd></div>
                <div><dt className="text-muted">Approved</dt><dd className="font-medium">{r.granted_at ? dmy(r.granted_at) : "—"}</dd></div>
                <div><dt className="text-muted">Plan</dt><dd className="font-medium">{r.plan === "lifetime" ? "Lifetime" : `Monthly · ${r.months} mo`}</dd></div>
                <div><dt className="text-muted">Expires</dt><dd className="font-medium">{r.plan === "lifetime" ? "Never" : r.expires_at ? dmy(r.expires_at) : "—"}</dd></div>
              </dl>
              <p className="mt-4 rounded-xl bg-bg2 px-4 py-3 text-sm text-muted">{NOTE[r.state]}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <CopyButton value={requestNo(r.id)} label="Copy request no." className="btn btn-ghost !min-h-[40px] !px-4 !py-2 !text-sm" />
                {r.state === "pending" && <Link href="/dashboard/support" className="btn btn-ghost !min-h-[40px] !px-4 !py-2 !text-sm">Ask about this</Link>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
