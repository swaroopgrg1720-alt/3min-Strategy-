import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, SectionHeading } from "@/components/ui/SectionHeading";
import { StrategySteps } from "@/components/sections/StrategySteps";
import { IllustrativeChart } from "@/components/sections/IllustrativeChart";
import { CTA } from "@/components/sections/CTA";
import { strategyFaqs } from "@/lib/config/strategy";

export const metadata: Metadata = {
  title: "How it works",
  alternates: { canonical: "/how-it-works" },
  description: "How 3MIN SCALP finds its entries: the higher-timeframe trend, technical analysis and the 3-minute system, as an automatic MT5 EA or a TradingView indicator.",
};

const ld = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: strategyFaqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

const comparison: [string, string, string][] = [
  ["Platform", "MetaTrader 5", "TradingView (web and mobile app)"],
  ["What it does", "Finds the setup and places the trade automatically", "Shows the setup on your chart with entry, exit, stop loss and take profit, plus advanced features"],
  ["Who places the trade", "The EA", "You"],
  ["Best for", "Traders who want automated trading", "Traders who want clear levels and prefer to decide each trade themselves"],
];

const automatic = [
  "Watches the market on the chart it is attached to.",
  "Reads the higher-timeframe trend and checks whether a setup is in place.",
  "Places the order with a stop loss and take profit attached.",
];

const yours = [
  "Keep MetaTrader 5 running. A VPS is recommended.",
  "Choose your risk settings and lot size.",
  "Test on a demo account before using real funds.",
];

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHeader eyebrow="How it works" title="How 3MIN SCALP finds its entries" text="Three layers work together: the trend on a higher timeframe, technical analysis and the 3-minute system." />

      <section className="section">
        <div className="container-x">
          <SectionHeading title="The three layers" text="Every setup has to pass all three before it becomes a trade or a signal." />
          <StrategySteps variant="ea" />
        </div>
      </section>

      <section className="section pt-0">
        <div className="container-x max-w-3xl">
          <IllustrativeChart />
        </div>
      </section>

      <section className="section border-y border-line bg-bg2/40">
        <div className="container-x">
          <SectionHeading title="Two ways to use it" text="Same approach, two products. Pick the platform and the style that suit you." />
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th className="py-3 pr-3 font-medium">&nbsp;</th>
                  <th className="py-3 pr-3 font-medium">MT5 Expert Advisor</th>
                  <th className="py-3 font-medium">TradingView indicator</th>
                </tr>
              </thead>
              <tbody className="[&_td]:border-b [&_td]:border-line/60 [&_td]:py-3 [&_td]:pr-3 [&_td]:align-top">
                {comparison.map(([k, a, b]) => (
                  <tr key={k}>
                    <td className="text-muted">{k}</td>
                    <td>{a}</td>
                    <td>{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/pricing" className="btn btn-primary">See the EA pricing</Link>
            <Link href="/indicator" className="btn btn-ghost">See the TradingView indicator</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <SectionHeading title="With the EA: what is automatic and what is yours" />
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <article className="card" data-reveal>
              <h3 className="text-lg font-semibold">The EA does</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted">{automatic.map((t) => (<li key={t}>{t}</li>))}</ul>
            </article>
            <article className="card" data-reveal>
              <h3 className="text-lg font-semibold">You do</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted">{yours.map((t) => (<li key={t}>{t}</li>))}</ul>
            </article>
          </div>
        </div>
      </section>

      <section className="section border-t border-line bg-bg2/40">
        <div className="container-x max-w-3xl">
          <SectionHeading title="Questions about the strategy" />
          <div className="mt-6 divide-y divide-line rounded-2xl border border-line bg-bg2/60">
            {strategyFaqs.map((f) => (
              <details key={f.q} className="group px-5 py-4 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {f.q}
                  <span aria-hidden="true" className="text-accent transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted">More answers are on the <Link href="/faq" className="text-accent underline">FAQ page</Link>. Read the <Link href="/risk-disclosure" className="text-accent underline">risk disclosure</Link> before you trade.</p>
        </div>
      </section>
      <CTA />
    </>
  );
}
