"use client";
import Link from "next/link";
import { useState } from "react";
import { PRODUCT_TYPES, ruleRows, usd, type ChallengeProduct, type ProductType } from "@/lib/challenges/shared";

function Card({ type, name, line, items }: { type: ProductType; name: string; line: string; items: ChallengeProduct[] }) {
  const [id, setId] = useState(items[0].id);
  const p = items.find((x) => x.id === id) ?? items[0];
  const direct = type === "direct";
  const selectId = `size-${type}`;
  return (
    <article id={type} data-reveal
      className={`card card-hover flex scroll-mt-24 flex-col ${direct ? "!border-accent/70 !bg-forest/40 shadow-glow" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-2xl font-bold">{name}</h3>
        {direct && <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-bg">Instant access</span>}
      </div>
      <p className="mt-1 text-sm text-muted">{line}</p>
      {direct && <p className="mt-2 text-sm font-semibold text-sun">Immediate simulated funded-account access.</p>}

      <p className="mt-6 flex items-baseline gap-2" aria-live="polite">
        <span className="font-display text-4xl font-bold" data-testid={`price-${type}`}>{usd(p.priceUsd)}</span>
        <span className="text-sm text-muted">for {usd(p.accountSize)}</span>
      </p>
      <p className="mt-1 text-xs text-muted">Starting from {usd(Math.min(...items.map((x) => x.priceUsd)))}</p>

      <label htmlFor={selectId} className="mt-5 text-sm font-medium">Account size</label>
      <select id={selectId} value={p.id} onChange={(e) => setId(e.target.value)}
        className="mt-2 min-h-[50px] w-full rounded-xl border border-line bg-bg px-4 text-base text-ink">
        {items.map((x) => <option key={x.id} value={x.id}>{usd(x.accountSize)}</option>)}
      </select>

      <dl className="mt-5 divide-y divide-line text-sm">
        {ruleRows(p).map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto pt-6">
        <Link href={`/checkout?product=${p.id}`} className="btn btn-primary w-full" aria-label={`Buy now: ${name}, ${usd(p.accountSize)} account, ${usd(p.priceUsd)}`}>Buy Now</Link>
        <Link href={`/trading-rules#rules-${type}`} className="mt-3 block text-center text-sm font-semibold text-accent">View all rules</Link>
      </div>
    </article>
  );
}

export function PricingCards({ products }: { products: ChallengeProduct[] }) {
  const groups = PRODUCT_TYPES.map((t) => ({ ...t, items: products.filter((p) => p.type === t.type) })).filter((g) => g.items.length);
  return (
    <div className="mt-8 grid items-stretch gap-5 lg:grid-cols-3">
      {groups.map((g) => <Card key={g.type} type={g.type} name={g.name} line={g.line} items={g.items} />)}
    </div>
  );
}
