import { PricingCards } from "./PricingCards";
import { PRODUCT_TYPES, usd, type ChallengeProduct } from "@/lib/challenges/shared";

export function Unavailable() {
  return <p role="status" className="mt-8 rounded-xl border border-line bg-bg2 px-4 py-5 text-sm text-muted">Prices are unavailable right now. Please try again shortly.</p>;
}

export function Programs({ products }: { products: ChallengeProduct[] }) {
  if (!products.length) return <Unavailable />;
  return (
    <>
      <PricingCards products={products} />
      <p className="mt-4 text-sm text-muted">All accounts are simulated. Payments are not open yet, so no money is taken.</p>
    </>
  );
}

export function PriceTable({ products }: { products: ChallengeProduct[] }) {
  if (!products.length) return null;
  const sizes = [...new Set(products.map((p) => p.accountSize))].sort((a, b) => a - b);
  return (
    <div className="mt-8 overflow-x-auto rounded-2xl border border-line bg-bg2/60">
      <table className="w-full min-w-[20rem] text-sm">
        <caption className="sr-only">Price of every account size for each product</caption>
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="px-3 py-3 text-left font-semibold sm:px-5">Account size</th>
            {PRODUCT_TYPES.map((t) => <th key={t.type} scope="col" className="px-2 py-3 text-right font-semibold sm:px-5">{t.name.replace(" Challenge", "")}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {sizes.map((size) => (
            <tr key={size}>
              <th scope="row" className="px-3 py-3 text-left font-medium text-muted sm:px-5">{usd(size)}</th>
              {PRODUCT_TYPES.map((t) => {
                const p = products.find((x) => x.type === t.type && x.accountSize === size);
                return <td key={t.type} className="px-2 py-3 text-right font-semibold sm:px-5" data-testid={`table-${t.type}-${size}`}>{p ? usd(p.priceUsd) : <span className="font-normal text-muted">Not offered</span>}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
