import Link from "next/link";
import { AccountGauges } from "@/components/veyra/AccountGauges";
import { Programs } from "@/components/veyra/Programs";
import { Faqs, Reasons, RuleTopics, StartCta, Steps } from "@/components/veyra/sections";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { listProducts } from "@/lib/challenges/db";

export const dynamic = "force-dynamic";
export const preferredRegion = "syd1";

export default async function Home() {
  const products = await listProducts();
  return (
    <>
      <section className="section">
        <div className="container-x grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <h1 className="text-4xl font-bold sm:text-6xl">Trade with purpose. Earn your potential.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              VEYRA FUNDING runs simulated forex trading challenges. Take a 2-Step or 1-Step evaluation, or start with Direct Funding, under published rules.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/challenges" className="btn btn-primary">Start Your Challenge</Link>
              <Link href="/trading-rules" className="btn btn-ghost">Read the trading rules</Link>
            </div>
            <p className="mt-4 text-sm text-muted">All accounts are simulated. Payments are not open yet.</p>
          </div>
          <AccountGauges />
        </div>
      </section>

      <section className="section border-y border-line bg-bg2/40">
        <div className="container-x">
          <SectionHeading title="Challenges and pricing" text="Two evaluations, or direct access." />
          <Programs products={products} />
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <SectionHeading title="How it works" />
          <Steps />
        </div>
      </section>

      <section className="section border-y border-line bg-bg2/40">
        <div className="container-x">
          <SectionHeading title="Why choose VEYRA FUNDING" />
          <Reasons />
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <SectionHeading title="Trading rules overview" text="What each challenge measures." />
          <RuleTopics />
          <Link href="/trading-rules" className="mt-4 inline-block text-sm font-semibold text-accent">All trading rules</Link>
        </div>
      </section>

      <section className="section border-t border-line bg-bg2/40">
        <div className="container-x">
          <SectionHeading title="Frequently asked questions" />
          <Faqs limit={5} />
          <Link href="/faq" className="mt-5 inline-block text-sm font-semibold text-accent">More questions</Link>
        </div>
      </section>

      {/* Testimonials appear here only once genuine ones exist. */}
      <StartCta />
    </>
  );
}
