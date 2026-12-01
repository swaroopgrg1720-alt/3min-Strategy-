import Link from "next/link";
import { requireUser, isAdminEmail } from "@/lib/auth";
import { Ico, dmy, type IconName } from "@/components/dashboard/ui";
import { ChangePassword } from "@/components/dashboard/ChangePassword";
import { signOutEverywhere } from "../account/actions";
import { myPayments, myLicenses, myIndicatorAccess } from "@/lib/db/customer";

export const dynamic = "force-dynamic";

const TABS = [
  { id: "account", label: "Account", icon: "user" },
  { id: "payments", label: "Payments", icon: "tools" },
  { id: "downloads", label: "Downloads", icon: "download" },
  { id: "security", label: "Security", icon: "key" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const STATUS: Record<string, [string, string, string]> = {
  confirmed: ["Paid", "border-emerald-400/40 bg-emerald-400/10 text-emerald-300", "bg-emerald-400"],
  payment_detected: ["Payment detected", "border-sky-400/40 bg-sky-400/10 text-sky-300", "bg-sky-400"],
  pending: ["Waiting for payment", "border-orange-400/40 bg-orange-400/10 text-orange-300", "bg-orange-400"],
  refunded: ["Refunded", "border-line bg-bg2 text-muted", "bg-muted"],
  failed: ["Failed", "border-red-400/40 bg-red-400/10 text-red-300", "bg-red-400"],
  expired: ["Expired", "border-line bg-bg2 text-muted", "bg-muted"],
};
const PRODUCT = (p: string) => (p === "TV_INDICATOR" ? "TradingView Indicator" : "3MIN SCALP EA");
const money = (v: number | string) => `$${Number(v).toFixed(2)}`;
const when = (iso: string | null) => (iso ? `${dmy(iso)} · ${iso.slice(11, 16)}` : "—");

function Panel({ label, icon, title, text, children, className = "" }: { label: string; icon: IconName; title: string; text?: string; children: React.ReactNode; className?: string }) {
  return (
    <section aria-label={label} className={`rounded-3xl border border-line bg-gradient-to-b from-bg2/70 to-bg p-5 sm:p-7 ${className}`}>
      <div className="mb-5 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-accent/25 bg-forest/50 text-accent"><Ico name={icon} size={20} /></span>
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          {text && <p className="mt-0.5 text-sm text-muted">{text}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line/80 bg-bg/60 px-4 py-3 backdrop-blur">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-display text-lg font-semibold">{value}</p>
    </div>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const active: TabId = (TABS.find((t) => t.id === tab)?.id ?? "account") as TabId;
  const user = await requireUser();
  const email = user.email ?? "";
  const initial = (email.charAt(0) || "A").toUpperCase();
  const [payments, licenses, access] = await Promise.all([
    active === "payments" ? myPayments(email) : Promise.resolve([]),
    myLicenses(),
    myIndicatorAccess(),
  ]);

  return (
    <>
      <div className="relative mb-6 overflow-hidden rounded-3xl border border-accent/25 bg-gradient-to-br from-forest/70 via-bg2 to-bg p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-wrap items-center gap-5">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-sun font-display text-3xl font-bold text-bg shadow-glow" aria-hidden="true">{initial}</span>
          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-[0.2em] text-accent">Settings</p>
            <h1 className="mt-1 truncate font-display text-2xl font-bold sm:text-3xl">{email.split("@")[0]}</h1>
            <p className="truncate text-sm text-muted">{email}</p>
          </div>
          {isAdminEmail(email) && <Link href="/admin" className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-accent/40 px-5 text-sm font-semibold text-accent active:bg-forest/40"><Ico name="user" size={18} />Admin panel</Link>}
        </div>
        <dl className="relative mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat label="Member since" value={dmy(user.created_at)} />
          <Stat label="EA licenses" value={String(licenses.length)} />
          <Stat label="Indicator requests" value={String(access.length)} />
        </dl>
      </div>

      <nav aria-label="Settings sections" className="mb-6 -mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <ul className="inline-flex min-w-full gap-1 rounded-2xl border border-line bg-bg2/70 p-1.5 sm:min-w-0">
          {TABS.map((t) => {
            const on = t.id === active;
            return (
              <li key={t.id} className="flex-1">
                <Link href={`/dashboard/settings?tab=${t.id}`} aria-current={on ? "page" : undefined}
                  className={`flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition ${on ? "bg-accent text-bg shadow-glow" : "text-muted hover:bg-forest/30 hover:text-ink"}`}>
                  <Ico name={t.icon} size={17} />{t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {active === "account" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Panel label="Profile" icon="user" title="Sign-in details" text="Licenses, requests and payments are linked to this email.">
            <dl className="divide-y divide-line rounded-2xl border border-line bg-bg text-sm">
              <div className="flex items-center justify-between gap-4 px-4 py-3"><dt className="text-muted">Email</dt><dd className="truncate font-medium">{email}</dd></div>
              <div className="flex items-center justify-between gap-4 px-4 py-3"><dt className="text-muted">Member since</dt><dd className="font-medium">{dmy(user.created_at)}</dd></div>
              <div className="flex items-center justify-between gap-4 px-4 py-3"><dt className="text-muted">Sign-in method</dt><dd className="font-medium">Email and password</dd></div>
            </dl>
          </Panel>

          <Panel label="Sessions" icon="key" title="Sign out" text="Sign out of this device, or of every device if you lost one.">
            <div className="grid gap-3">
              <form action="/auth/signout" method="post">
                <button className="group flex min-h-[60px] w-full items-center justify-between rounded-2xl border border-red-400/40 bg-gradient-to-r from-red-500/15 to-transparent px-5 text-left transition hover:border-red-400/70 active:scale-[0.99]">
                  <span className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-400/15 text-red-300"><Ico name="arrow" size={18} /></span><span><span className="block font-semibold text-red-200">Sign out</span><span className="block text-xs text-muted">This device only</span></span></span>
                  <span aria-hidden="true" className="text-red-300 transition group-hover:translate-x-0.5">→</span>
                </button>
              </form>
              <form action={signOutEverywhere}>
                <button className="flex min-h-[60px] w-full items-center justify-between rounded-2xl border border-line px-5 text-left transition hover:border-red-400/40 active:scale-[0.99]">
                  <span className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-bg2 text-muted"><Ico name="box" size={18} /></span><span><span className="block font-semibold">Sign out everywhere</span><span className="block text-xs text-muted">Ends every signed-in device</span></span></span>
                  <span aria-hidden="true" className="text-muted">›</span>
                </button>
              </form>
            </div>
          </Panel>
        </div>
      )}

      {active === "payments" && (
        <Panel label="Payments" icon="tools" title="Payment history" text="Every payment on your email, newest first. Payments are in crypto only.">
          {payments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line p-8 text-center">
              <p className="font-display text-base font-semibold">No payments yet</p>
              <p className="mt-1 text-sm text-muted">Purchases appear here after checkout.</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {payments.map((p) => {
                const [label, cls, dot] = STATUS[p.order_status] ?? [p.order_status, "border-line bg-bg2 text-muted", "bg-muted"];
                return (
                  <li key={p.order_id} className="rounded-2xl border border-line bg-bg p-5 transition hover:border-accent/30">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-display font-semibold">{PRODUCT(p.product)}</p>
                        <p className="text-sm text-muted">{p.plan === "lifetime" ? "Lifetime" : `Monthly${p.months ? ` · ${p.months} month${p.months === 1 ? "" : "s"}` : ""}`}</p>
                        <p className="mt-1 break-all font-mono text-xs text-muted">{p.order_id}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-xl font-bold">{money(p.amount_usd)}</p>
                        <span className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}><span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />{label}</span>
                      </div>
                    </div>
                    <ol className="mt-5 grid gap-3 sm:grid-cols-2">
                      <li className="rounded-xl bg-bg2 p-3 text-sm"><p className="text-xs text-muted">Created</p><p className="mt-0.5 font-medium">{when(p.created_at)}</p></li>
                      <li className="rounded-xl bg-bg2 p-3 text-sm"><p className="text-xs text-muted">Confirmed</p><p className="mt-0.5 font-medium">{p.confirmed_at ? when(p.confirmed_at) : "Not yet"}</p></li>
                      {p.coin && <li className="rounded-xl bg-bg2 p-3 text-sm"><p className="text-xs text-muted">Paid with</p><p className="mt-0.5 font-medium">{p.coin}{p.network ? ` · ${p.network}` : ""}</p></li>}
                      {p.tv_username && <li className="rounded-xl bg-bg2 p-3 text-sm"><p className="text-xs text-muted">TradingView username</p><p className="mt-0.5 font-mono font-medium">@{p.tv_username}</p></li>}
                    </ol>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      )}

      {active === "downloads" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {([
            { href: "https://www.metatrader5.com/en/download", icon: "box", title: "MetaTrader 5", text: "Official download for Windows, Mac, iOS and Android.", ext: true },
            { href: "https://www.tradingview.com/", icon: "chip", title: "TradingView", text: "Open TradingView, then add your indicator from Invite-only scripts.", ext: true },
            { href: "/dashboard/license", icon: "key", title: "EA license and file", text: "Your license key, expiry and the 3MIN SCALP EA download.", ext: false },
            { href: "/dashboard/indicator", icon: "book", title: "Indicator setup", text: "Status of your TradingView access and the setup steps.", ext: false },
          ] as const).map((l) => (
            <a key={l.title} href={l.href} {...(l.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group flex min-h-[150px] flex-col justify-between rounded-3xl border border-line bg-gradient-to-b from-bg2/70 to-bg p-6 transition hover:-translate-y-0.5 hover:border-accent/40 active:scale-[0.99]">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-accent/25 bg-forest/50 text-accent"><Ico name={l.icon} size={20} /></span>
              <span className="mt-4">
                <span className="block font-display text-lg font-semibold">{l.title}</span>
                <span className="mt-1 block text-sm text-muted">{l.text}</span>
              </span>
              <span className="mt-4 text-sm font-semibold text-accent">{l.ext ? "Open official site ↗" : "Go →"}</span>
            </a>
          ))}
        </div>
      )}

      {active === "security" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Panel label="Password" icon="key" title="Change password" text="Use a long, unique password you do not use anywhere else.">
            <ChangePassword />
          </Panel>
          <Panel label="Sessions" icon="alert" title="Signed-in devices" text="Lost a phone or used a shared computer? Sign out everywhere, then sign in again.">
            <form action={signOutEverywhere}>
              <button className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border border-red-400/30 px-5 text-sm font-semibold text-red-300 transition hover:bg-red-400/10 active:scale-[0.99]">Sign out on all devices</button>
            </form>
          </Panel>
        </div>
      )}
    </>
  );
}
