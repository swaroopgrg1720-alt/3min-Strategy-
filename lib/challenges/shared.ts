/** Types and display helpers for the challenge catalogue. Safe for browser and server. No prices live here. */
export type ProductType = "two_step" | "one_step" | "direct";

export interface ChallengeProduct {
  id: string;
  type: ProductType;
  name: string;
  accountSize: number;
  priceUsd: number;
  phase1Target: number | null;
  phase2Target: number | null;
  dailyDrawdown: number;
  maxDrawdown: number;
  maxTrailing: boolean;
  consistencyPct: number | null;
  minTradingDays: number;
  profitSplit: number;
  unlimitedPeriod: boolean;
  active: boolean;
}

/** Display order and the fixed marketing lines for each product. */
export const PRODUCT_TYPES: { type: ProductType; name: string; line: string }[] = [
  { type: "two_step", name: "2-Step Challenge", line: "Two evaluation phases" },
  { type: "one_step", name: "1-Step Challenge", line: "One evaluation phase" },
  { type: "direct", name: "Direct Funding", line: "No evaluation required" },
];

export const usd = (v: number) =>
  `$${v.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 })}`;

export function ruleRows(p: ChallengeProduct): [string, string][] {
  const rows: [string, string][] = [];
  if (p.type === "direct") rows.push(["Evaluation phases", "None"], ["Profit target", "None"]);
  else if (p.type === "two_step") rows.push(["Phase 1 profit target", `${p.phase1Target}%`], ["Phase 2 profit target", `${p.phase2Target}%`]);
  else rows.push(["Profit target", `${p.phase1Target}%`]);
  rows.push(["Daily drawdown", `${p.dailyDrawdown}%`], ["Maximum drawdown", `${p.maxDrawdown}%${p.maxTrailing ? " trailing" : ""}`]);
  if (p.consistencyPct !== null) rows.push(["Consistency rule", `${p.consistencyPct}%`]);
  if (p.type === "direct") rows.push(["Before first payout", `${p.minTradingDays} valid trading days`]);
  else rows.push(["Minimum trading days", p.type === "two_step" ? `${p.minTradingDays} per phase` : String(p.minTradingDays)]);
  rows.push(["Profit split", `${p.profitSplit}%`]);
  if (p.unlimitedPeriod) rows.push(["Evaluation period", "Unlimited"]);
  return rows;
}
