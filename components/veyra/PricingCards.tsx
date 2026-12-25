"use client";
import Link from "next/link";
import { useState } from "react";
import { PRODUCT_TYPES, ruleRows, usd, type ChallengeProduct, type ProductType } from "@/lib/challenges/shared";

const short = (n: number) => `$${n / 1000}K`;

function Card({ type, name, line, items }: { type: ProductType; name: string; line: string; items: ChallengeProduct[] }) {
  const [id, setId] = useState(items[0].id);
  const p = items.find((x) => x.id === id) ?? items[0];
  const direct = type === "direct";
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

      <fieldset className="mt-5">
        <legend className="text-sm font-medium">Account size</legend>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {items.map((x) => (
            <label key={x.id} htmlFor={`size-${x.id}`} className="cursor-pointer">
              <input id={`size-${x.id}`} type="radio" name={`size-${type}`} value={x.id} checked={x.id === p.id} onChange={() => setId(x.id)} className="peer sr-only" />
              <span aria-hidden="true" className="flex min-h-[44px] items-center justify-center rounded-xl border border-line bg-bg text-sm font-semibold text-muted transition peer-checked:border-accent peer-checked:bg-accent peer-checked:text-bg peer-focus-visible:ring-2 peer-focus-visible:ring-sun">{short(x.accountSize)}</span>
              <span className="sr-only">{usd(x.accountSize)}</span>
            </label>
          ))}
        </div>
      </fieldset>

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
    <>
      <nav aria-label="Jump to a product" className="mt-8 grid grid-flow-col auto-cols-fr gap-1 rounded-2xl border border-line bg-bg2 p-1 lg:hidden">
        {groups.map((g) => <a key={g.type} href={`#${g.type}`} className="flex min-h-[44px] items-center justify-center rounded-xl px-2 text-center text-sm font-semibold active:bg-forest">{g.name.replace(" Challenge", "")}</a>)}
      </nav>
      <div className="mt-5 grid items-stretch gap-5 lg:mt-8 lg:grid-cols-3">
        {groups.map((g) => <Card key={g.type} type={g.type} name={g.name} line={g.line} items={g.items} />)}
      </div>
    </>
  );
}
