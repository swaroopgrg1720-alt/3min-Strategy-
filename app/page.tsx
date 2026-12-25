import Link from "next/link";
import { Calculator } from "@/components/veyra/Calculator";
import { Corridor } from "@/components/veyra/Corridor";
import { CompareRules, Journeys, Markets, Stats } from "@/components/veyra/Showcase";
import { Programs } from "@/components/veyra/Programs";
import { Faqs, Reasons, StartCta } from "@/components/veyra/sections";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { listProducts } from "@/lib/challenges/db";

export const dynamic = "force-dynamic";
export const preferredRegion = "syd1";

export default async function Home() {
  const products = await listProducts();
  return (
    <>
      <section className="hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="container-x grid items-center gap-12 py-14 sm:py-24 lg:grid-cols-[1fr_1fr]">
          <div className="hero-rise">
            <h1 className="text-[2.6rem] font-bold leading-[1.05] sm:text-6xl">Trade with purpose. Earn your potential.</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Simulated forex trading challenges with published rules. Take a 2-Step or 1-Step evaluation, or start with Direct Funding.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/challenges" className="btn btn-primary">Start Your Challenge</Link>
              <Link href="/trading-rules" className="btn btn-ghost">Read the trading rules</Link>
            </div>
            <p className="mt-5 text-sm text-muted">All accounts are simulated. Payments are not open yet.</p>
          </div>
          {products.length > 0 && <Corridor products={products} />}
        </div>
      </section>

      {products.length > 0 && <Stats products={products} />}

      <section className="section">
        <div className="container-x">
          <SectionHeading center title="Challenges and pricing" text="One size selector, three ways to start." />
          <Programs products={products} />
        </div>
      </section>

      {products.length > 0 && (
        <>
          <section className="section border-t border-line bg-bg2/40">
            <div className="container-x">
              <SectionHeading title="Your limits in dollars" text="Pick an account and see what each percentage means." />
              <Calculator products={products} />
            </div>
          </section>

          <section className="section">
            <div className="container-x">
              <SectionHeading title="Your path to a payout request" text="What happens in each product, step by step." />
              <Journeys products={products} />
            </div>
          </section>

          <section className="section pt-0">
            <div className="container-x">
              <SectionHeading title="Compare the rules" />
              <CompareRules products={products} />
              <Link href="/trading-rules" className="mt-5 inline-block text-sm font-semibold text-accent">All trading rules</Link>
            </div>
          </section>
        </>
      )}

      <Markets />

      <section className="section">
        <div className="container-x">
          <SectionHeading title="Why choose VEYRA FUNDING" />
          <Reasons />
        </div>
      </section>

      <section className="section border-t border-line bg-bg2/40">
        <div className="container-x">
          <SectionHeading title="Frequently asked questions" />
          <Faqs />
        </div>
      </section>

      {/* Testimonials appear here only once genuine ones exist. */}
      <StartCta />
    </>
  );
}
