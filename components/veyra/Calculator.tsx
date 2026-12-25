"use client";
import { useState } from "react";
import { Money, Segmented, sizeLabel } from "./motion";
import { usd, type ChallengeProduct, type ProductType } from "@/lib/challenges/shared";

const NAMES: Record<ProductType, string> = { two_step: "2-Step", one_step: "1-Step", direct: "Direct" };

/** The approved percentages turned into dollars for a chosen account. */
export function Calculator({ products }: { products: ChallengeProduct[] }) {
  const types = (["two_step", "one_step", "direct"] as ProductType[]).filter((t) => products.some((p) => p.type === t));
  const [type, setType] = useState<ProductType>(types[0]);
  const items = products.filter((p) => p.type === type).sort((a, b) => a.accountSize - b.accountSize);
  const [wanted, setSize] = useState(25000);
  const p = items.find((x) => x.accountSize === wanted) ?? items[0];
  const of = (pct: number) => (p.accountSize * pct) / 100;
  const tiles: { label: string; value: number; note: string; tone: string }[] = [
    ...(p.phase1Target ? [{ label: type === "two_step" ? "Phase 1 target" : "Profit target", value: of(p.phase1Target), note: `${p.phase1Target}% gain`, tone: "text-blue" }] : []),
    ...(p.phase2Target ? [{ label: "Phase 2 target", value: of(p.phase2Target), note: `${p.phase2Target}% gain`, tone: "text-blue" }] : []),
    { label: "Daily loss limit", value: of(p.dailyDrawdown), note: `${p.dailyDrawdown}% in one day`, tone: "text-ink" },
    { label: "Maximum loss", value: of(p.maxDrawdown), note: `${p.maxDrawdown}%${p.maxTrailing ? " trailing" : " in total"}`, tone: "text-ink" },
  ];
  return (
    <div className="corridor mt-10">
      <div className="grid gap-3 lg:grid-cols-[1fr_1.7fr]">
        <Segmented name="calc-type" label="Product" value={type} onChange={setType} options={types.map((t) => ({ value: t, label: NAMES[t] }))} />
        <Segmented name="calc-size" label="Account size" value={p.accountSize} onChange={setSize} options={items.map((x) => ({ value: x.accountSize, label: sizeLabel(x.accountSize), full: usd(x.accountSize) }))} />
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-flow-col md:auto-cols-fr md:grid-cols-none">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl border border-line bg-bg/70 p-4">
            <dt className="text-sm text-muted">{t.label}</dt>
            <dd className={`mt-1 font-display text-2xl font-bold sm:text-3xl ${t.tone}`}><Money value={t.value} /></dd>
            <dd className="text-xs text-muted">{t.note}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs leading-relaxed text-muted">These are the percentages applied to the starting balance. The exact calculation method will be published with the full rules before payments open.</p>
    </div>
  );
}
