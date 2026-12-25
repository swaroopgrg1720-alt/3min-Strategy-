"use client";
import { useState } from "react";
import { Segmented } from "./motion";
import type { ChallengeProduct, ProductType } from "@/lib/challenges/shared";

const NAMES: Record<ProductType, string> = { two_step: "2-Step", one_step: "1-Step", direct: "Direct" };
/** Made-up equity path, as fractions: 1 touches the target, -1 touches the loss limit. */
const PATH = [0, 0.12, 0.05, 0.24, -0.14, -0.3, -0.08, 0.16, 0.1, 0.36, 0.3, 0.52, 0.4, 0.66, 0.6, 0.82, 0.78, 1];
const W = 420, H = 260, TOP = 34, BOTTOM = 226;

/** The rules drawn as a corridor: a balance moving between the profit target and the maximum loss line. */
export function Corridor({ products }: { products: ChallengeProduct[] }) {
  const types = (["two_step", "one_step", "direct"] as ProductType[]).filter((t) => products.some((p) => p.type === t));
  const [type, setType] = useState<ProductType>(types[0]);
  const p = products.find((x) => x.type === type)!;
  const up = p.phase1Target ?? p.maxDrawdown;
  const y = (pct: number) => TOP + ((up - pct) / (up + p.maxDrawdown)) * (BOTTOM - TOP);
  const points = PATH.map((v, i) => [8 + (i / (PATH.length - 1)) * (W - 24), y(v > 0 ? v * up * (p.phase1Target ? 1 : 0.8) : v * p.maxDrawdown)]);
  const line = points.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(1)} ${b.toFixed(1)}`).join(" ");
  const end = points[points.length - 1];

  return (
    <figure className="corridor">
      <Segmented name="hero" label="Show the limits for" value={type} onChange={setType} options={types.map((t) => ({ value: t, label: NAMES[t] }))} />
      <svg key={type} viewBox={`0 0 ${W} ${H}`} className="mt-5 w-full" role="img"
        aria-label={`Illustration of an account moving between ${p.phase1Target ? `a ${p.phase1Target}% profit target and ` : ""}a ${p.maxDrawdown}% maximum loss limit`}>
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3D87FF" stopOpacity="0.35" /><stop offset="1" stopColor="#3D87FF" stopOpacity="0" /></linearGradient>
        </defs>
        {p.phase1Target && (
          <g>
            <line x1="0" x2={W} y1={y(up)} y2={y(up)} stroke="#73D2FF" strokeWidth="1.5" strokeDasharray="6 6" />
            <text x="4" y={y(up) - 10} fill="#73D2FF" fontSize="13" fontWeight="600">Profit target +{p.phase1Target}%{type === "two_step" ? " (phase 1)" : ""}</text>
          </g>
        )}
        <line x1="0" x2={W} y1={y(0)} y2={y(0)} stroke="#1D2B4E" strokeWidth="1.5" />
        <text x={W - 4} y={y(0) + 16} textAnchor="end" fill="#A5B4D4" fontSize="11">Starting balance</text>
        <line x1="0" x2={W} y1={y(-p.maxDrawdown)} y2={y(-p.maxDrawdown)} stroke="#FF7A8A" strokeWidth="1.5" strokeDasharray="6 6" />
        <text x="4" y={y(-p.maxDrawdown) + 20} fill="#FF7A8A" fontSize="13" fontWeight="600">Maximum loss {p.maxDrawdown}%{p.maxTrailing ? " trailing" : ""}</text>
        <path d={`${line} L${end[0]} ${y(0)} L8 ${y(0)} Z`} fill="url(#fill)" className="hv-area" />
        <path d={line} pathLength={1} fill="none" stroke="#3D87FF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="draw-line" />
        <g className="corridor-dot"><circle cx={end[0]} cy={end[1]} r="11" fill="#73D2FF" opacity="0.2" /><circle cx={end[0]} cy={end[1]} r="5" fill="#73D2FF" /></g>
      </svg>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[["Daily loss limit", `${p.dailyDrawdown}%`], ["Profit split", `${p.profitSplit}%`], [type === "direct" ? "Consistency rule" : "Minimum days", type === "direct" ? `${p.consistencyPct}%` : String(p.minTradingDays)]].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-line bg-bg/70 px-2 py-3">
            <dd className="font-display text-xl font-bold">{v}</dd>
            <dt className="text-xs text-muted">{k}</dt>
          </div>
        ))}
      </dl>
      <figcaption className="mt-3 text-center text-xs text-muted">Illustration of the rules. Not a real account or result.</figcaption>
    </figure>
  );
}
