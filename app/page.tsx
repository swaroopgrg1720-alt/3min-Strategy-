import Link from "next/link";
import { Hero } from "@/components/sections/Hero";
import { HowItWorks } from "@/components/sections/Cards";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Pricing } from "@/components/sections/Pricing";
import { CTA } from "@/components/sections/CTA";
import { ResultsSection } from "@/components/results/ResultsSection";
import { eaResults } from "@/lib/config/results";
import { sortedPosts } from "@/lib/config/blog";

const products = [
  {
    eyebrow: "MetaTrader 5",
    title: "Expert Advisor",
    text: "Places trades for you in MetaTrader 5, with stop loss and take profit attached.",
    href: "/pricing",
    more: { label: "EA FAQ", href: "/ea/faq" },
    tone: "text-accent",
  },
  {
    eyebrow: "TradingView",
    title: "Indicator",
    text: "Draws entries, exits and levels on your TradingView chart. You place the trade yourself.",
    href: "/indicator",
    more: { label: "Indicator FAQ", href: "/indicator/faq" },
    tone: "text-blue",
  },
];

export default function Home() {
  return (
    <>
      <Hero />

      <section className="section pt-0">
        <div className="container-x">
          <div className="grid gap-5 md:grid-cols-2">
            {products.map((p) => (
              <article key={p.title} className="card card-hover flex flex-col" data-reveal>
                <p className={`text-xs font-semibold uppercase tracking-wider ${p.tone}`}>{p.eyebrow}</p>
                <h2 className="mt-3 text-2xl font-bold">{p.title}</h2>
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{p.text}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={p.href} className="btn btn-primary !py-2.5">View details</Link>
                  <Link href={p.more.href} className="btn btn-ghost !py-2.5">{p.more.label}</Link>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-muted">
            Not sure which one fits? <Link href="/compare" className="font-semibold text-blue">Compare them side by side</Link>.
          </p>
        </div>
      </section>

      <ResultsSection data={eaResults} />

      <section className="section border-y border-line bg-bg2/40">
        <div className="container-x">
          <SectionHeading eyebrow="How it works" title="From purchase to MT5 in four steps" />
          <HowItWorks />
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Pricing" title="Simple licensing" text="Monthly or lifetime access. Crypto payments only." />
          <Pricing />
        </div>
      </section>

      <section className="section pt-0">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Learn" title="Read before you trade" />
            <Link href="/blog" className="text-sm font-semibold text-blue">All articles →</Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {sortedPosts().slice(0, 3).map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="card card-hover flex flex-col" data-reveal>
                <span className="text-xs font-semibold text-accent">{p.tag}</span>
                <h3 className="mt-3 text-lg font-bold leading-snug">{p.title}</h3>
                <p className="mt-5 text-xs text-muted">{p.minutes} min read</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CTA />
    </>
  );
}
