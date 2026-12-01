import Link from "next/link";
import { requireUser, isAdminEmail } from "@/lib/auth";
import { dmy } from "@/components/dashboard/ui";
import { ChangePassword } from "@/components/dashboard/ChangePassword";
import { signOutEverywhere } from "../account/actions";
import { myPayments } from "@/lib/db/customer";

export const dynamic = "force-dynamic";

const STATUS: Record<string, [string, string]> = {
  confirmed: ["Paid", "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"],
  payment_detected: ["Payment detected", "border-sky-400/40 bg-sky-400/10 text-sky-300"],
  pending: ["Waiting for payment", "border-orange-400/40 bg-orange-400/10 text-orange-300"],
  refunded: ["Refunded", "border-line bg-bg2 text-muted"],
  failed: ["Failed", "border-red-400/40 bg-red-400/10 text-red-300"],
  expired: ["Expired", "border-line bg-bg2 text-muted"],
};
const PRODUCT = (p: string) => (p === "TV_INDICATOR" ? "TradingView Indicator" : "3MIN SCALP EA");
const money = (v: number | string) => `$${Number(v).toFixed(2)}`;
const when = (iso: string | null) => (iso ? `${dmy(iso)} ${iso.slice(11, 16)}` : "—");

function Section({ label, title, text, children }: { label: string; title: string; text?: string; children: React.ReactNode }) {
  return (
    <section aria-label={label} className="rounded-2xl border border-line bg-bg p-5 sm:p-6">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      {text && <p className="mb-4 mt-1 text-sm text-muted">{text}</p>}
      {children}
    </section>
  );
}

export default async function Page() {
  const user = await requireUser();
  const email = user.email ?? "";
  const payments = await myPayments(email);
  const initial = (email.charAt(0) || "A").toUpperCase();
  const links = [
    { href: "https://www.metatrader5.com/en/download", title: "MetaTrader 5", text: "Official download for Windows, Mac, iOS and Android.", ext: true },
    { href: "https://www.tradingview.com/", title: "TradingView", text: "Open TradingView to add your indicator from Invite-only scripts.", ext: true },
    { href: "/dashboard/downloads", title: "EA file", text: "Download the 3MIN SCALP EA for your MT5.", ext: false },
  ];

  return (
    <>
      <div className="mb-6 overflow-hidden rounded-3xl border border-accent/25 bg-gradient-to-br from-forest/60 via-bg2 to-bg p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-sun font-display text-3xl font-bold text-bg shadow-glow" aria-hidden="true">{initial}</span>
          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-wider text-accent">Settings</p>
            <h1 className="mt-1 truncate font-display text-2xl font-bold sm:text-3xl">{email.split("@")[0]}</h1>
            <p className="truncate text-sm text-muted">{email} · Member since {dmy(user.created_at)}</p>
          </div>
          {isAdminEmail(email) && <Link href="/admin" className="inline-flex min-h-[46px] items-center rounded-full border border-accent/40 px-5 text-sm font-semibold text-accent active:bg-forest/40">Admin panel</Link>}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section label="Security" title="Change password" text="Use a long, unique password you do not use anywhere else.">
          <ChangePassword />
        </Section>

        <Section label="Sessions" title="Sign out" text="Sign out of this device, or of every device if you lost one.">
          <div className="grid gap-3">
            <form action="/auth/signout" method="post">
              <button className="group flex min-h-[56px] w-full items-center justify-between rounded-2xl border border-red-400/40 bg-gradient-to-r from-red-500/15 to-transparent px-5 text-left transition hover:border-red-400/70 active:scale-[0.99]">
                <span><span className="block font-semibold text-red-200">Sign out</span><span className="block text-xs text-muted">This device only</span></span>
                <span aria-hidden="true" className="text-red-300 transition group-hover:translate-x-0.5">→</span>
              </button>
            </form>
            <form action={signOutEverywhere}>
              <button className="flex min-h-[56px] w-full items-center justify-between rounded-2xl border border-line px-5 text-left transition hover:border-red-400/40 active:scale-[0.99]">
                <span><span className="block font-semibold">Sign out everywhere</span><span className="block text-xs text-muted">Ends every signed-in device</span></span>
                <span aria-hidden="true" className="text-muted">›</span>
              </button>
            </form>
          </div>
        </Section>

        <div className="lg:col-span-2">
          <Section label="Payments" title="Payment history" text="Every payment on your email, with its steps. Crypto only.">
            {payments.length === 0 ? (
              <p className="rounded-xl bg-bg2 p-4 text-sm text-muted">No payments yet. Purchases appear here after checkout.</p>
            ) : (
              <ul className="space-y-3">
                {payments.map((p) => {
                  const [label, cls] = STATUS[p.order_status] ?? [p.order_status, "border-line bg-bg2 text-muted"];
                  return (
                    <li key={p.order_id} className="rounded-2xl border border-line bg-bg2/60 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold">{PRODUCT(p.product)} · {p.plan === "lifetime" ? "Lifetime" : `Monthly${p.months ? ` · ${p.months} mo` : ""}`}</p>
                          <p className="break-all font-mono text-xs text-muted">Order {p.order_id}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-display text-lg font-bold">{money(p.amount_usd)}</p>
                          <span className={`mt-1 inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{label}</span>
                        </div>
                      </div>
                      <ol className="mt-4 space-y-2 border-l border-line pl-4 text-sm">
                        <li><span className="text-muted">Created</span> · {when(p.created_at)}</li>
                        {p.coin && <li><span className="text-muted">Paid with</span> · {p.coin}{p.network ? ` (${p.network})` : ""}</li>}
                        {p.tv_username && <li><span className="text-muted">TradingView username</span> · @{p.tv_username}</li>}
                        <li><span className="text-muted">Confirmed</span> · {p.confirmed_at ? when(p.confirmed_at) : "Not yet"}</li>
                      </ol>
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>
        </div>

        <div className="lg:col-span-2">
          <Section label="Platforms" title="Trading platforms" text="Install MT5 and open TradingView, then follow the setup for your product.">
            <ul className="grid gap-3 sm:grid-cols-3">
              {links.map((l) => (
                <li key={l.title}>
                  <a href={l.href} {...(l.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="flex h-full min-h-[120px] flex-col justify-between rounded-2xl border border-line bg-bg2/60 p-4 transition hover:border-accent/40 active:scale-[0.99]">
                    <span className="font-display text-base font-semibold">{l.title}</span>
                    <span className="mt-2 text-sm text-muted">{l.text}</span>
                    <span className="mt-3 text-sm font-semibold text-accent">{l.ext ? "Open ↗" : "Go to downloads →"}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
    </>
  );
}
