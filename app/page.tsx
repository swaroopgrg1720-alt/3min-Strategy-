import Link from "next/link";
import { Hero } from "@/components/sections/Hero";
import { CardGrid, HowItWorks, MarketCards, overviewCards } from "@/components/sections/Cards";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Pricing } from "@/components/sections/Pricing";
import { SocialProof, Testimonials, FollowSection } from "@/components/sections/Proof";
import { CTA } from "@/components/sections/CTA";
import { WhyUs } from "@/components/sections/WhyUs";
import { StrategySteps } from "@/components/sections/StrategySteps";
import { ResultsSection } from "@/components/results/ResultsSection";
import { eaResults } from "@/lib/config/results";
import { sortedPosts } from "@/lib/config/blog";

export default function Home() {
  return (
    <>
      <Hero />
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Overview" title="One EA. Multiple Markets." text="3MIN SCALP is an automated trading solution designed for MetaTrader 5 users who want to explore systematic trading across multiple instruments from one Expert Advisor." />
          <CardGrid items={overviewCards} />
        </div>
      </section>
      <section className="section border-y border-line bg-bg2/40">
        <div className="container-x">
          <SectionHeading eyebrow="The strategy" title="How 3MIN SCALP finds its entries" text="Three layers work together: the trend on a higher timeframe, technical analysis and the 3-minute system." />
          <StrategySteps variant="ea" />
          <div className="mt-8"><Link href="/how-it-works" className="btn btn-ghost">Read the full explanation</Link></div>
        </div>
      </section>
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Why 3MIN SCALP" title="Built for a clear, simple experience" />
          <div className="mt-10"><WhyUs /></div>
        </div>
      </section>
      <section className="section border-y border-line bg-bg2/40">
        <div className="container-x">
          <SectionHeading eyebrow="Markets" title="Three Markets. One Trading System." />
          <MarketCards />
        </div>
      </section>
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="How it works" title="From purchase to MT5 in four steps" />
          <HowItWorks />
          <div className="mt-8"><Link href="/pricing" className="btn btn-primary">Get Started</Link></div>
        </div>
      </section>
      <ResultsSection data={eaResults} />
      <section className="section border-y border-line bg-bg2/40">
        <div className="container-x">
          <SectionHeading eyebrow="Transparency" title="Trust is earned, not claimed" text="We do not publish unverified results. Verification and reviews will appear here when real data exists." />
          <SocialProof />
          <Testimonials />
        </div>
      </section>
      <section className="section">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Learn" title="Read before you trade" text="Short, plain guides on risk, costs and setup." />
            <Link href="/blog" className="text-sm font-semibold text-blue">All articles →</Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {sortedPosts().slice(0, 3).map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="card card-hover flex flex-col" data-reveal>
                <span className="text-xs font-semibold text-accent">{p.tag}</span>
                <h3 className="mt-3 text-lg font-bold leading-snug">{p.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{p.excerpt}</p>
                <p className="mt-5 text-xs text-muted">{p.minutes} min read</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Pricing" title="Simple licensing" />
          <Pricing />
        </div>
      </section>
      <section className="section border-t border-line bg-bg2/40">
        <div className="container-x">
          <SectionHeading eyebrow="Community" title="Follow 3MIN SCALP" />
          <FollowSection />
        </div>
      </section>
      <CTA />
    </>
  );
}
