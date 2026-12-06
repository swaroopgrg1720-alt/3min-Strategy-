import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/SectionHeading";
import { CardGrid, featureCards } from "@/components/sections/Cards";
import { CTA } from "@/components/sections/CTA";
import { strategyLayers, strategyNote } from "@/lib/config/strategy";
import Link from "next/link";

const delivered = [
  { t: "Compiled EX5 file", x: "The EA ships as a compiled file that loads straight into MetaTrader 5." },
  { t: "Licence key", x: "Each licence is tied to your account and shown in your dashboard, with its expiry date." },
  { t: "Step-by-step setup", x: "Installation and testing guidance, written for MetaTrader 5 beginners." },
  { t: "Renewals in one step", x: "Monthly or lifetime options, with renewal from the dashboard when you need it." },
];

export const metadata: Metadata = { title: "Features", alternates: { canonical: "/features" }, description: "Features of 3MIN SCALP, a MetaTrader 5 multi-pair Expert Advisor." };

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Features" title="Built for MetaTrader 5" text="What 3MIN SCALP is, without the hype." />
      <section className="section"><div className="container-x"><CardGrid items={featureCards} />
        <p className="mt-8 text-sm text-muted">Features are described only as far as they are confirmed. Capabilities are added to this page when they are verified.</p>
      </div></section>
      <section className="section border-t border-line bg-bg2/40">
        <div className="container-x">
          <p className="eyebrow">How the strategy is built</p>
          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">Three layers, in plain words</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {strategyLayers.map((l) => (
              <article key={l.title} className="card card-hover" data-reveal>
                <span className="text-xs font-bold tracking-wider text-blue">{l.n}</span>
                <h3 className="mt-3 text-lg font-bold">{l.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{l.text}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted">{strategyNote}</p>
        </div>
      </section>
      <section className="section">
        <div className="container-x">
          <p className="eyebrow">What you receive</p>
          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">Everything in one licence</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {delivered.map((d) => (
              <li key={d.t} className="flex gap-4 rounded-3xl border border-line bg-bg2 p-5 sm:p-6">
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                <div>
                  <p className="font-semibold">{d.t}</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-muted">{d.x}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-muted">New to MetaTrader 5? Start with our <Link href="/blog" className="font-semibold text-blue">learning articles</Link>, then the <Link href="/documentation" className="font-semibold text-blue">documentation</Link>.</p>
        </div>
      </section>
      <CTA />
    </>
  );
}
