import Link from "next/link";
import { Hero } from "@/components/sections/Hero";
import { HowItWorks } from "@/components/sections/Cards";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Pricing } from "@/components/sections/Pricing";
import { CTA } from "@/components/sections/CTA";
import { ResultsSection } from "@/components/results/ResultsSection";
import { eaResults } from "@/lib/config/results";
import { sortedPosts } from "@/lib/config/blog";
import { indicatorEnabled, indicatorPlanPrice, plans } from "@/lib/config/pricing";
import { IconBook, IconChart, IconCheck, IconKey, IconLayers, IconSupport } from "@/components/ui/Icons";

const products = [
  {
    eyebrow: "MetaTrader 5",
    title: "Expert Advisor",
    text: "Places trades for you in MetaTrader 5, with stop loss and take profit attached.",
    points: ["Runs inside MetaTrader 5", "EURUSD, GBPUSD and XAUUSD", "Monthly or lifetime licence"],
    price: `From ${plans.monthly.priceLabel} a month, or ${plans.lifetime.priceLabel} lifetime`,
    href: "/ea",
    more: { label: "EA FAQ", href: "/ea/faq" },
    tone: "text-accent",
  },
  {
    eyebrow: "TradingView",
    title: "Indicator",
    text: "Draws entries, exits and levels on your TradingView chart. You place the trade yourself.",
    points: ["Entries, exits and levels on your chart", "Added to your TradingView account", "You decide every trade"],
    price: indicatorEnabled
      ? `From $${indicatorPlanPrice("monthly")} a month, or $${indicatorPlanPrice("lifetime")} lifetime`
      : "Coming soon",
    href: "/indicator",
    more: { label: "Indicator FAQ", href: "/indicator/faq" },
    tone: "text-blue",
  },
];

const reasons = [
  { icon: <IconChart />, title: "Built for MetaTrader 5", text: "Runs inside the platform you already use.", wide: true },
  { icon: <IconLayers />, title: "Three markets", text: "EURUSD, GBPUSD and XAUUSD." },
  { icon: <IconKey />, title: "Licence in your dashboard", text: "Each licence shows its expiry date." },
  { icon: <IconBook />, title: "Setup guide", text: "Step-by-step installation, plus articles on risk and the basics." },
  { icon: <IconSupport />, title: "Support by chat", text: "Ask questions on the site and get help from the team." },
];

export default function Home() {
  return (
    <>
      <Hero />

      <section className="section pt-0">
        <div className="container-x">
          <div className="grid gap-5 md:grid-cols-2">
            {products.map((p) => (
              <article key={p.title} className="card card-hover relative flex flex-col overflow-hidden p-6 sm:p-8" data-reveal>
                <p className={`text-xs font-semibold uppercase tracking-wider ${p.tone}`}>{p.eyebrow}</p>
                <h2 className="mt-3 text-2xl font-bold sm:text-3xl">{p.title}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{p.text}</p>
                <ul className="mt-6 space-y-3 text-[15px]">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-3 text-ink/90">
                      <IconCheck className="mt-0.5 shrink-0 text-accent" width={16} height={16} />
                      {pt}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-8">
                  <p className="border-t border-line pt-5 text-sm font-semibold">{p.price}</p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link href={p.href} className="btn btn-primary !py-2.5">View details</Link>
                    <Link href={p.more.href} className="btn btn-ghost !py-2.5">{p.more.label}</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-muted">
            Not sure which one fits? <Link href="/compare" className="font-semibold text-blue">Compare them side by side</Link>.
          </p>
        </div>
      </section>

      <section className="section border-t border-line bg-bg2/40">
        <div className="container-x">
          <SectionHeading eyebrow="Why 3MIN SCALP" title="Everything runs from one licence" text="One product, set up once, with the help you need to get started." />
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {reasons.map((r) => (
              <article key={r.title} className={`card card-hover ${r.wide ? "md:col-span-2" : ""}`} data-reveal>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-forest/40 text-accent">{r.icon}</div>
                <h3 className="mt-5 text-lg font-semibold">{r.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{r.text}</p>
              </article>
            ))}
          </div>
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
            <Link href="/blog" className="text-sm font-semibold text-blue">All articles</Link>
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
