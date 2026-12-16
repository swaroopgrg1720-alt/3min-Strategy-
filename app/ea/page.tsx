import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/SectionHeading";
import { Pricing } from "@/components/sections/Pricing";
import { CTA } from "@/components/sections/CTA";
import { strategyLayers } from "@/lib/config/strategy";
import { ARTICLES } from "@/lib/config/help";

export const metadata: Metadata = {
  title: "MT5 Expert Advisor",
  alternates: { canonical: "/ea" },
  description: "3MIN SCALP is a MetaTrader 5 Expert Advisor for EURUSD, GBPUSD and XAUUSD. Compare the monthly and lifetime plans.",
};

const facts = ["MetaTrader 5", "EURUSD, GBPUSD, XAUUSD", "Monthly or lifetime"];

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="MT5 Expert Advisor" title="3MIN SCALP for MetaTrader 5" text="An Expert Advisor that places trades for you in MetaTrader 5, with stop loss and take profit attached." />
      <section className="section pt-0">
        <div className="container-x">
          <ul className="flex flex-wrap gap-2.5">
            {facts.map((f) => (<li key={f} className="rounded-full border border-line bg-bg2 px-4 py-2 text-sm text-ink">{f}</li>))}
          </ul>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {strategyLayers.map((l) => (
              <article key={l.title} className="card" data-reveal>
                <span className="text-xs font-bold tracking-wider text-blue">{l.n}</span>
                <h2 className="mt-3 text-lg font-bold">{l.title}</h2>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{l.text}</p>
              </article>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            <Link href="/ea/faq" className="font-semibold text-blue">EA FAQ</Link>
            <Link href="/documentation" className="font-semibold text-blue">Documentation</Link>
            <Link href="/compare" className="font-semibold text-blue">Compare with the indicator</Link>
          </div>
        </div>
      </section>
      <section className="section border-t border-line">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <div>
            <p className="eyebrow">Before you start</p>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">What you need in place</h2>
            <ul className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted">
              <li><span className="font-semibold text-ink">MetaTrader 5 installed</span> with a broker account you control.</li>
              <li><span className="font-semibold text-ink">Algo Trading switched on</span> so the EA is allowed to place orders.</li>
              <li><span className="font-semibold text-ink">A VPS is recommended</span> so MetaTrader 5 keeps running. The EA only trades while the platform is open.</li>
              <li><span className="font-semibold text-ink">A demo account first</span> is the safest way to see how the EA behaves on your broker before you use real funds.</li>
            </ul>
            <p className="mt-6 text-sm text-muted">Trading involves substantial risk. No profits are guaranteed.</p>
          </div>
          <div className="card">
            <p className="font-semibold">Install the EA in MetaTrader 5</p>
            <ol className="mt-5 space-y-3 text-[15px] leading-relaxed text-muted">
              {(ARTICLES.find((a) => a.id === "ea-install")?.steps ?? []).map((step, i) => (
                <li key={step} className="flex gap-3"><span className="w-6 shrink-0 font-mono text-xs text-blue">{i + 1}</span><span>{step}</span></li>
              ))}
            </ol>
            <Link href="/help" className="mt-6 inline-block text-sm font-semibold text-blue">Full setup help</Link>
          </div>
        </div>
      </section>
      <section className="section border-t border-line bg-bg2/40">
        <div className="container-x">
          <h2 className="text-2xl font-bold sm:text-3xl">Choose a plan</h2>
          <Pricing />
        </div>
      </section>
      <CTA />
    </>
  );
}
