/**
 * Challenge programmes shown on the public site.
 *
 * DEVELOPMENT DEFAULTS. These are placeholders for building and testing, not approved business rules.
 * The live (production) site shows "To be announced" instead. They only appear on preview and local builds,
 * clearly marked. Once the owner sets real rules, replace the values and set RULES_APPROVED to true.
 */
export const RULES_APPROVED: boolean = false;
export const showValues = RULES_APPROVED || process.env.VERCEL_ENV !== "production";
export const isDraft = !RULES_APPROVED;
export const TBA = "To be announced";

export type RuleKey = "sizes" | "price" | "target" | "daily" | "max" | "days" | "leverage" | "split" | "restrictions";

export const RULE_LABELS: Record<RuleKey, string> = {
  sizes: "Simulated account size",
  price: "Price",
  target: "Profit target",
  daily: "Daily drawdown limit",
  max: "Maximum drawdown",
  days: "Minimum trading days",
  leverage: "Leverage",
  split: "Profit split (funded stage)",
  restrictions: "Trading restrictions",
};

export interface Program {
  id: "one-step" | "two-step" | "instant";
  name: string;
  summary: string;
  stages: string[];
  future?: boolean;
  rules: Partial<Record<RuleKey, string>>;
}

export const programs: Program[] = [
  {
    id: "one-step",
    name: "1-Step Challenge",
    summary: "One evaluation stage, then the funded-stage simulation.",
    stages: ["Evaluation", "Funded simulation"],
    rules: { sizes: "$10,000 to $100,000", price: "Sample: from $99", target: "10%", daily: "4%", max: "6%", days: "3", leverage: "1:30", split: "80%", restrictions: "Draft list" },
  },
  {
    id: "two-step",
    name: "2-Step Challenge",
    summary: "Two evaluation stages, then the funded-stage simulation.",
    stages: ["Stage 1", "Stage 2", "Funded simulation"],
    rules: { sizes: "$10,000 to $100,000", price: "Sample: from $79", target: "8%, then 5%", daily: "5%", max: "10%", days: "3 per stage", leverage: "1:30", split: "80%", restrictions: "Draft list" },
  },
  {
    id: "instant",
    name: "Instant Funding",
    summary: "A possible future product. It is not available and has no rules yet.",
    stages: ["Funded simulation"],
    future: true,
    rules: {},
  },
];

export const ruleValue = (p: Program, k: RuleKey) => (showValues ? p.rules[k] ?? TBA : TBA);
