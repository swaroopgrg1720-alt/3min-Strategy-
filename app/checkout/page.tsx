import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SaveSelection } from "@/components/veyra/SaveSelection";
import { PageHeader } from "@/components/ui/SectionHeading";
import { getUser } from "@/lib/auth";
import { getActiveProduct } from "@/lib/challenges/db";
import { ruleRows, usd } from "@/lib/challenges/shared";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export const preferredRegion = "syd1";

export default async function Page({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const id = String((await searchParams).product ?? "");
  const product = await getActiveProduct(id);
  if (product && !(await getUser())) redirect(`/login?next=${encodeURIComponent(`/checkout?product=${product.id}`)}`);

  return (
    <>
      <PageHeader title="Checkout" text="Check your selection." />
      <section className="section">
        <div className="container-x max-w-xl">
          {!product ? (
            <div className="card">
              <p className="font-semibold">That product is not available.</p>
              <Link href="/challenges" className="btn btn-primary mt-5">Choose a challenge</Link>
            </div>
          ) : (
            <div className="card">
              <p className="rounded-xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-200">
                Development placeholder. Payments are not connected yet. You will not be charged and no trading account will be created.
              </p>
              <h2 className="mt-5 text-2xl font-bold">{product.name}</h2>
              <dl className="mt-4 divide-y divide-line text-sm">
                <div className="flex justify-between gap-4 py-2.5"><dt className="text-muted">Account size (simulated)</dt><dd className="font-semibold">{usd(product.accountSize)}</dd></div>
                {ruleRows(product).map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}
                <div className="flex items-baseline justify-between gap-4 py-3"><dt className="font-semibold">Price</dt><dd className="font-display text-2xl font-bold">{usd(product.priceUsd)}</dd></div>
              </dl>
              <div className="mt-4"><SaveSelection productId={product.id} /></div>
              <Link href="/challenges" className="mt-4 block text-center text-sm font-semibold text-accent">Change selection</Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
