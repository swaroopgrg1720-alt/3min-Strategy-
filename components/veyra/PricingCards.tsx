"use client";
import Link from "next/link";
import { useState, type PointerEvent } from "react";
import { Money, Segmented, sizeLabel } from "./motion";
import { PRODUCT_TYPES, ruleRows, usd, type ChallengeProduct, type ProductType } from "@/lib/challenges/shared";

/** Lets the card's light follow the pointer. */
function spotlight(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
}

function Card({ type, name, line, items, size }: { type: ProductType; name: string; line: string; items: ChallengeProduct[]; size: number }) {
  const found = items.find((x) => x.accountSize === size);
  const p = found ?? items[0];
  const direct = type === "direct";
  const headline: [string, string][] = [
    direct ? ["Phases", "None"] : ["Target", type === "two_step" ? `${p.phase1Target}% / ${p.phase2Target}%` : `${p.phase1Target}%`],
    ["Daily loss", `${p.dailyDrawdown}%`],
    ["Max loss", `${p.maxDrawdown}%`],
  ];
  return (
    <article id={type} onPointerMove={spotlight} className={`price-card flex h-full scroll-mt-24 flex-col ${direct ? "price-card-featured" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-2xl font-bold">{name}</h3>
        {direct && <span className="rounded-full bg-gradient-to-r from-accent to-blue px-3 py-1 text-xs font-semibold text-bg">Instant access</span>}
      </div>
      <p className="mt-1 text-sm text-muted">{direct ? "Immediate simulated funded-account access." : line}</p>

      {found ? (
        <p className="mt-6 flex flex-wrap items-baseline gap-x-2">
          <Money value={p.priceUsd} testId={`price-${type}`} className="price-figure" />
          <span className="text-sm text-muted">one fee for a {usd(p.accountSize)} account</span>
        </p>
      ) : (
        <p className="mt-6 text-lg font-semibold text-muted">Not offered at {usd(size)}</p>
      )}

      <dl className="mt-6 grid grid-cols-3 gap-2">
        {headline.map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-line bg-bg/70 px-2 py-3 text-center">
            <dd className="font-display text-base font-bold sm:text-lg">{v}</dd>
            <dt className="mt-0.5 text-xs text-muted">{k}</dt>
          </div>
        ))}
      </dl>

      <dl className="mt-5 text-sm">
        {ruleRows(p).map(([k, v]) => (
          <div key={k} className="flex items-baseline gap-3 border-b border-line/70 py-2.5 last:border-0">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 shrink-0 self-center text-accent"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <dt className="text-muted">{k}</dt>
            <dd className="ml-auto text-right font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto pt-6">
        {found && <Link href={`/checkout?product=${p.id}`} className={`btn w-full ${direct ? "btn-primary" : "btn-outline"}`} aria-label={`Buy now: ${name}, ${usd(p.accountSize)} account, ${usd(p.priceUsd)}`}>Buy Now</Link>}
        <Link href={`/trading-rules#rules-${type}`} className="mt-3 block text-center text-sm font-semibold text-accent">View all rules</Link>
      </div>
    </article>
  );
}

export function PricingCards({ products }: { products: ChallengeProduct[] }) {
  const groups = PRODUCT_TYPES.map((t) => ({ ...t, items: products.filter((p) => p.type === t.type) })).filter((g) => g.items.length);
  const sizes = [...new Set(products.map((p) => p.accountSize))].sort((a, b) => a - b);
  const [size, setSize] = useState(sizes.includes(10000) ? 10000 : sizes[0]);
  return (
    <>
      <div className="mx-auto mt-10 max-w-2xl">
        <p className="mb-3 text-center text-sm font-semibold">Choose your account size</p>
        <Segmented name="size" label="Account size" value={size} onChange={setSize} options={sizes.map((s) => ({ value: s, label: sizeLabel(s), full: usd(s) }))} />
      </div>
      <nav aria-label="Jump to a product" className="mt-4 flex justify-center gap-5 text-sm font-semibold text-accent lg:hidden">
        {groups.map((g) => <a key={g.type} href={`#${g.type}`} className="flex min-h-[44px] items-center">{g.name.replace(" Challenge", "")}</a>)}
      </nav>
      <div className="mt-4 grid items-stretch gap-6 lg:mt-10 lg:grid-cols-3">
        {groups.map((g) => <div key={g.type} data-reveal><Card type={g.type} name={g.name} line={g.line} items={g.items} size={size} /></div>)}
      </div>
    </>
  );
}
