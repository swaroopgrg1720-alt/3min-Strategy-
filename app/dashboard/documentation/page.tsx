import Link from "next/link";
import { Ico, PageHeader, type IconName } from "@/components/dashboard/ui";

export const dynamic = "force-dynamic";

const SECTIONS = [
  { id: "start", label: "Quick start", icon: "clock" },
  { id: "ea", label: "Install the EA", icon: "box" },
  { id: "demo", label: "Test first", icon: "alert" },
  { id: "indicator", label: "TradingView indicator", icon: "chip" },
  { id: "licenses", label: "Licenses & renewals", icon: "key" },
  { id: "payments", label: "Payments", icon: "tools" },
  { id: "trouble", label: "Troubleshooting", icon: "help" },
] as const;

const EA_STEPS = [
  "Open MetaTrader 5.",
  "Click File, then Open Data Folder.",
  "Open the MQL5 folder, then Experts.",
  "Copy the EX5 file into the Experts folder.",
  "Restart MT5, or right-click Expert Advisors in the Navigator and choose Refresh.",
  "Find 3MIN SCALP in the Navigator and drag it onto a supported chart.",
  "Enter your license key in the EA settings when it asks for it.",
  "Turn on Algo Trading (the button in the top toolbar) so the EA can place trades.",
];

const TROUBLE = [
  ["The EA is not placing trades", "Check that Algo Trading is on (green button in the toolbar), the chart is a supported symbol, and your license is Active in My License."],
  ["The EA says the license is invalid", "Copy the key exactly from My License, with no spaces. If it still fails, open a support request with your MT5 account number."],
  ["The indicator does not show on my chart", "Check your request is Approved on the Indicator page, that you are signed in to the same TradingView username, and that you added it from Invite-only scripts."],
  ["My payment shows Waiting for payment", "Crypto payments can take time to confirm. Check Settings, then Payments. Contact support with the order number if it stays pending."],
];

function Section({ id, icon, title, children }: { id: string; icon: IconName; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 rounded-3xl border border-line bg-gradient-to-b from-bg2/70 to-bg p-5 sm:p-8">
      <div className="mb-5 flex items-center gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-accent/25 bg-forest/50 text-accent"><Ico name={icon} size={20} /></span>
        <h2 className="font-display text-xl font-semibold">{title}</h2>
      </div>
      <div className="space-y-4 text-[0.95rem] leading-relaxed text-ink/90">{children}</div>
    </section>
  );
}

function Steps({ items }: { items: string[] }) {
  return (
    <ol className="grid gap-3">
      {items.map((s, i) => (
        <li key={s} className="flex gap-4 rounded-2xl border border-line bg-bg p-4">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest font-mono text-xs font-semibold text-accent">{i + 1}</span>
          <span>{s}</span>
        </li>
      ))}
    </ol>
  );
}

function Tip({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-sun/30 bg-sun/10 p-4 text-sm text-ink/90">{children}</p>;
}

export default function Page() {
  return (
    <>
      <PageHeader title="Documentation" text="Setup, licenses and troubleshooting for your products." />

      <div className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-8">
        <nav aria-label="On this page" className="mb-6 -mx-4 overflow-x-auto px-4 lg:sticky lg:top-24 lg:mx-0 lg:mb-0 lg:h-fit lg:px-0">
          <ul className="flex min-w-max gap-2 lg:min-w-0 lg:flex-col lg:gap-1">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex min-h-[44px] items-center gap-3 whitespace-nowrap rounded-xl border border-line bg-bg2/60 px-4 text-sm font-medium text-muted transition hover:border-accent/40 hover:text-ink lg:border-transparent lg:bg-transparent">
                  <Ico name={s.icon} size={17} />{s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-6">
          <Section id="start" icon="clock" title="Quick start">
            <p>Here is the shortest route from purchase to trading:</p>
            <ol className="grid gap-3 sm:grid-cols-2">
              {["Buy a product and pay in crypto.", "For the EA, your license appears under My License. For the indicator, wait for Approved on the Indicator page.", "Install and attach the EA, or add the indicator in TradingView.", "Test on a demo account before you use real money."].map((t, i) => (
                <li key={t} className="rounded-2xl bg-bg p-4"><span className="font-mono text-xs text-accent">0{i + 1}</span><p className="mt-1 text-sm">{t}</p></li>
              ))}
            </ol>
          </Section>

          <Section id="ea" icon="box" title="Install the EA">
            <p>The 3MIN SCALP EA runs inside MetaTrader 5 (MT5). Download the file from your <Link className="text-accent underline" href="/dashboard/license">license page</Link> and MT5 from the <a className="text-accent underline" href="https://www.metatrader5.com/en/download" target="_blank" rel="noopener noreferrer">official site</a>.</p>
            <Steps items={EA_STEPS} />
            <p className="text-sm text-muted">The EA is supported on EURUSD, GBPUSD and XAUUSD. Available settings depend on the current version.</p>
          </Section>

          <Section id="demo" icon="alert" title="Test first">
            <p>Run the EA on a demo account before you use real funds. Broker conditions change results. Check these with your broker:</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {["Spread", "Slippage", "Execution", "Commission", "Liquidity", "Trading conditions"].map((x) => (<li key={x} className="flex items-center gap-2 rounded-xl bg-bg p-3 text-sm"><Ico name="check" size={16} />{x}</li>))}
            </ul>
            <Tip>A VPS can keep the EA running when your computer is off. Requirements depend on your setup and broker.</Tip>
          </Section>

          <Section id="indicator" icon="chip" title="TradingView indicator">
            <p>The indicator is added to your TradingView account by hand after payment. Your request has to show <span className="font-semibold text-emerald-300">Approved</span> first.</p>
            <Steps items={["Check the Indicator page shows Approved.", "Sign in to TradingView with the username you gave at checkout.", "Open a chart. It is built for the 3 minute chart.", "Click Indicators, choose Invite-only scripts, then add the indicator.", "Open its settings (the gear icon) to adjust what you need."]} />
            <p>Works on TradingView desktop, web and mobile. Check TradingView compatibility for your symbol.</p>
          </Section>

          <Section id="licenses" icon="key" title="Licenses & renewals">
            <p>An EA license is tied to one MT5 account and shows its expiry on My License. Monthly licenses can be extended from the Renew button. Renewals add time to the same license, so the key stays the same.</p>
            <Tip>Copy the key exactly. Never share your key, because each one is tied to your account.</Tip>
          </Section>

          <Section id="payments" icon="tools" title="Payments">
            <p>All payments are in crypto. Every payment appears under <Link className="text-accent underline" href="/dashboard/settings?tab=payments">Settings, then Payments</Link>, with its status and steps.</p>
            <p>Status meanings: <span className="text-orange-300">Waiting for payment</span>, <span className="text-sky-300">Payment detected</span>, <span className="text-emerald-300">Paid</span>, <span className="text-muted">Refunded</span> and <span className="text-red-300">Failed</span>.</p>
          </Section>

          <Section id="trouble" icon="help" title="Troubleshooting">
            <div className="grid gap-3">
              {TROUBLE.map(([q, a]) => (
                <details key={q} className="group rounded-2xl border border-line bg-bg p-5 open:border-accent/30">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium">{q}<span className="text-accent transition group-open:rotate-90" aria-hidden="true">›</span></summary>
                  <p className="mt-3 text-sm text-muted">{a}</p>
                </details>
              ))}
            </div>
            <p className="pt-2 text-sm">Still stuck? <Link className="text-accent underline" href="/dashboard/support">Open a support request</Link>.</p>
          </Section>

          <p className="rounded-2xl border border-line bg-bg2/60 p-4 text-xs leading-relaxed text-muted">Trading involves substantial risk and is not suitable for every investor. Past performance does not guarantee future results. Read the <a className="text-accent underline" href="/risk-disclosure">Risk Disclosure</a>.</p>
        </div>
      </div>
    </>
  );
}
