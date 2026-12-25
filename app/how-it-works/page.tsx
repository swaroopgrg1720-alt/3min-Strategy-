import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/SectionHeading";
import { StartCta, Steps } from "@/components/veyra/sections";
import { Journeys } from "@/components/veyra/Showcase";
import { listProducts } from "@/lib/challenges/db";

export const metadata: Metadata = { title: "How It Works", alternates: { canonical: "/how-it-works" }, description: "How a VEYRA FUNDING evaluation works, from sign-up to payout request." };

export const dynamic = "force-dynamic";
export const preferredRegion = "syd1";

export default async function Page() {
  const products = await listProducts();
  return (
    <>
      <PageHeader title="How It Works" text="From your account to a payout request." />
      <section className="section">
        <div className="container-x">
          <Steps />
          {products.length > 0 && <Journeys products={products} />}
          <div className="mt-10 max-w-2xl space-y-3 text-muted">
            <p>Trading accounts are not open yet. When they are, rules will be checked on our server, and crossing a drawdown limit will fail the challenge.</p>
            <p>A payout request is reviewed before anything is paid. It can be approved or rejected with a recorded reason.</p>
          </div>
        </div>
      </section>
      <StartCta />
    </>
  );
}
