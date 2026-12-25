import type { Metadata } from "next";
import { Calculator } from "@/components/veyra/Calculator";
import { PriceTable, Programs } from "@/components/veyra/Programs";
import { CompareRules, Markets } from "@/components/veyra/Showcase";
import { PageHeader, SectionHeading } from "@/components/ui/SectionHeading";
import { listProducts } from "@/lib/challenges/db";

export const metadata: Metadata = { title: "Challenges and Pricing", alternates: { canonical: "/challenges" }, description: "VEYRA FUNDING 2-Step, 1-Step and Direct Funding prices for every account size." };
export const dynamic = "force-dynamic";
export const preferredRegion = "syd1";

export default async function Page() {
  const products = await listProducts();
  return (
    <>
      <PageHeader title="Challenges and Pricing" text="Choose a product and an account size. All accounts are simulated." />
      <section className="section !pt-2 sm:!pt-6"><div className="container-x"><Programs products={products} /></div></section>
      {products.length > 0 && (
        <>
          <section className="section border-t border-line bg-bg2/40">
            <div className="container-x">
              <SectionHeading title="Compare the rules" />
              <CompareRules products={products} />
            </div>
          </section>
          <section className="section">
            <div className="container-x">
              <SectionHeading title="Your limits in dollars" text="Pick an account and see what each percentage means." />
              <Calculator products={products} />
            </div>
          </section>
          <section className="section pt-0">
            <div className="container-x">
              <SectionHeading title="Compare all prices" />
              <PriceTable products={products} />
            </div>
          </section>
          <Markets />
        </>
      )}
    </>
  );
}
