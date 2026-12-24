import type { Metadata } from "next";
import Link from "next/link";
import { Unavailable } from "@/components/veyra/Programs";
import { RuleTopics } from "@/components/veyra/sections";
import { PageHeader, SectionHeading } from "@/components/ui/SectionHeading";
import { listProducts } from "@/lib/challenges/db";
import { PRODUCT_TYPES, ruleRows } from "@/lib/challenges/shared";

export const metadata: Metadata = { title: "Trading Rules", alternates: { canonical: "/trading-rules" }, description: "VEYRA FUNDING rules for 2-Step, 1-Step and Direct Funding." };
export const dynamic = "force-dynamic";
export const preferredRegion = "syd1";

export default async function Page() {
  const products = await listProducts();
  return (
    <>
      <PageHeader title="Trading Rules" text="The limits for each product, and what each one measures." />
      <section className="section">
        <div className="container-x">
          <SectionHeading title="Rules by product" />
          {!products.length && <Unavailable />}
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {PRODUCT_TYPES.map((t) => {
              const p = products.find((x) => x.type === t.type);
              if (!p) return null;
              return (
                <article key={t.type} id={`rules-${t.type}`} className="card scroll-mt-24">
                  <h3 className="text-xl font-bold">{t.name}</h3>
                  <dl className="mt-4 divide-y divide-line text-sm">
                    {ruleRows(p).map(([k, v]) => (
                      <div key={k} className="flex items-baseline justify-between gap-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
                    ))}
                  </dl>
                  <Link href={`/challenges#${t.type}`} className="mt-5 inline-block text-sm font-semibold text-accent">See prices</Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <section className="section pt-0">
        <div className="container-x">
          <SectionHeading title="What the rules measure" />
          <RuleTopics />
        </div>
      </section>
    </>
  );
}
