import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { myIndicatorAccess } from "@/lib/db/customer";
import { PageHeader, dmy, daysLeft } from "@/components/dashboard/ui";
import { CopyButton } from "@/components/dashboard/CopyButton";
import { RequestStatus, requestNo } from "@/components/dashboard/RequestStatus";
import { indicator, indicatorEnabled } from "@/lib/config/pricing";

export const dynamic = "force-dynamic";

const NOTE: Record<string, string> = {
  pending: "Payment received. We are adding your username to the indicator by hand. This usually takes a short while.",
  active: "Access is approved. Open TradingView, click Indicators, choose Invite-only scripts and add it to your chart.",
  revoked: "This access was removed. Contact support if you think this is a mistake.",
  expired: "This access has ended. Renew below to continue.",
};

const STEPS = [
  ["Wait for Approved", "The status turns green once your username has been added."],
  ["Open TradingView", "Sign in with the username you gave at checkout."],
  ["Add the indicator", "Click Indicators, choose Invite-only scripts, then tap the indicator."],
  ["Set up alerts (optional)", "Use the TradingView alert button and pick the indicator's conditions."],
];

export default async function Page() {
  await requireUser();
  const rows = await myIndicatorAccess();
  const count = (s: string) => rows.filter((r) => r.state === s).length;
  const counters = [
    ["Pending", count("pending"), "text-orange-300", "bg-orange-400"],
    ["Approved", count("active"), "text-emerald-300", "bg-emerald-400"],
    ["Rejected", count("revoked"), "text-red-300", "bg-red-400"],
    ["Expired", count("expired"), "text-muted", "bg-muted"],
  ] as const;

  return (
    <>
      <PageHeader title="TradingView Indicator" text={indicatorEnabled ? indicator.name : "Your TradingView indicator access and requests."}>
        {indicatorEnabled && <Link href="/dashboard/renew?product=indicator" className="inline-flex min-h-[40px] items-center rounded-full bg-accent px-4 text-sm font-semibold text-bg">Buy another</Link>}
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {counters.map(([label, n, tone, dot]) => (
          <div key={label} className="rounded-2xl border border-line bg-bg p-4">
            <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted"><span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />{label}</p>
            <p className={`mt-1 font-display text-2xl font-bold ${tone}`}>{n}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-8 font-display text-lg font-semibold">Your requests</h2>
      {rows.length === 0 ? (
        <section className="mt-3 rounded-2xl border border-dashed border-line bg-bg p-8 text-center">
          <p className="font-display text-lg font-semibold">No indicator access yet</p>
          <p className="mt-1 text-sm text-muted">{indicatorEnabled ? "Buy it with crypto and we add it to your TradingView username." : "It is not on sale yet."}</p>
          {indicatorEnabled && <Link href="/dashboard/renew?product=indicator" className="mt-5 inline-flex min-h-[46px] items-center rounded-full bg-accent px-6 text-sm font-semibold text-bg">Buy the indicator</Link>}
        </section>
      ) : (
        <ul className="mt-3 space-y-3">
          {rows.map((r) => {
            const left = daysLeft(r.expires_at);
            return (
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
                  <div><dt className="text-muted">Expires</dt><dd className="font-medium">{r.plan === "lifetime" ? "Never" : r.expires_at ? `${dmy(r.expires_at)}${left !== null && left > 0 ? ` · ${left} days` : ""}` : "—"}</dd></div>
                </dl>
                <p className="mt-4 rounded-xl bg-bg2 px-4 py-3 text-sm text-muted">{NOTE[r.state]}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <CopyButton value={requestNo(r.id)} label="Copy request no." className="btn btn-ghost !min-h-[40px] !px-4 !py-2 !text-sm" />
                  {r.plan === "monthly" && r.state !== "revoked" && (
                    <Link href={`/dashboard/renew?product=indicator&access=${r.id}`} className="btn btn-primary !min-h-[40px] !px-4 !py-2 !text-sm">Renew</Link>
                  )}
                  {r.state === "pending" && <Link href="/dashboard/support" className="btn btn-ghost !min-h-[40px] !px-4 !py-2 !text-sm">Ask about this</Link>}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <section className="mt-8 rounded-2xl border border-line bg-bg p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold">How to use it</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="flex gap-3 rounded-xl bg-bg2 p-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-semibold text-accent">{i + 1}</span>
              <span><span className="block font-medium">{t}</span><span className="text-sm text-muted">{d}</span></span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
