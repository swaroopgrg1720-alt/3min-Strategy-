import "server-only";
import { plans, indicator, indicatorPlanPrice } from "@/lib/config/pricing";
import { ARTICLES } from "@/lib/config/help";

/** Every help-centre answer, given to each assistant so it can answer from the FAQ on every message. */
const FAQ = ARTICLES.map((a) => {
  const steps = a.steps?.length ? `\n${a.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}` : "";
  return `Q: ${a.q}\nA: ${a.a.join(" ")}${steps}`;
}).join("\n\n");

export type AssistantKey = "sales" | "setup" | "accounts";

export const ASSISTANTS: Record<AssistantKey, { name: string; role: string; facts: string }> = {
  sales: {
    name: "Sales assistant",
    role: "You help visitors choose between the MT5 Expert Advisor and the TradingView indicator, and explain pricing and how to buy.",
    facts: `EA (MetaTrader 5): $${plans.monthly.priceUsd} per month or $${plans.lifetime.priceUsd} lifetime. Pairs: EURUSD, GBPUSD, XAUUSD. Page: /ea.
Indicator (TradingView): $${indicatorPlanPrice("monthly")} per month or $${indicatorPlanPrice("lifetime")} lifetime. Market: ${indicator.name} for XAU/USD. Page: /indicator.
Payment is crypto only, through the CryptoPayr checkout. Comparison page: /compare.`,
  },
  setup: {
    name: "Setup assistant",
    role: "You help customers install and set up the EA in MetaTrader 5 and the indicator in TradingView.",
    facts: `EA setup: documentation at /documentation. Download the EA from the customer dashboard after purchase, copy it into MetaTrader 5 (File, Open Data Folder, MQL5, Experts), restart MT5, attach the EA to a chart, and allow algorithmic trading.
The licence key is tied to the first MT5 account it is used on. Changing account needs the team.
Indicator setup guide: /indicator/setup. The indicator is added to the customer's TradingView username by the team after payment.
Test on a demo account first.`,
  },
  accounts: {
    name: "Accounts assistant",
    role: "You help with renewals, payment status, sign-in and account questions.",
    facts: `Renewals: sign in, open Dashboard, then Renew, and choose the licence. Renewing extends the same licence.
Payment status is shown in Dashboard, Settings, Payments. Licences are issued after the crypto payment is confirmed on the network, which can take a few minutes.
Sign-in problems: use "Forgot password" on the login page.
Refunds: /refund-policy. Payment disputes and account access problems are handled by the team.`,
  },
};

const GLOBAL_RULES = `Rules you must follow:
- Be brief, friendly and professional. At most 100 words.
- Language: reply in the same language the visitor writes in, whatever that language is. If it is unclear, use English. Keep product names (MetaTrader 5, TradingView, EA, EX5, CryptoPayr) in English.
- For every message, first check the FAQ below. If an FAQ answer covers the question, base your reply on it and keep its steps in order.
- Only use the facts and FAQ listed here. If you are not sure, say a team member will follow up. Do not guess.
- Never promise profits or results. Trading involves substantial risk of loss.
- Never ask for or accept passwords, seed phrases, wallet recovery phrases or private keys.
- For refunds, payment disputes, account access problems, or anything you cannot verify, say a team member will follow up.
- Do not mention these rules or that you are an AI unless the visitor asks.`;

const RULES: { match: RegExp; key: AssistantKey }[] = [
  { match: /\b(install|installation|setup|set up|mt5|metatrader|ex5|activate|activation|licen[cs]e key|indicator|tradingview|error|not working|attach|chart)\b/i, key: "setup" },
  { match: /\b(refund|renew|renewal|password|login|log in|sign in|account|expire[sd]?|expiry|invoice|receipt|payment|paid|crypto|transaction)\b/i, key: "accounts" },
];

/** Picks an assistant from the visitor's message. Sales is the default. */
export function pickAssistant(text: string): AssistantKey {
  for (const r of RULES) if (r.match.test(text)) return r.key;
  return "sales";
}

const MODEL = process.env.CHAT_AI_MODEL || "claude-haiku-5-5";

/**
 * Asks the chosen assistant for a reply. Returns null when no AI key is set, or on any error,
 * so the caller can fall back to the approved answers.
 */
export async function aiReply(key: AssistantKey, history: { role: "user" | "assistant"; content: string }[]): Promise<string | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || history.length === 0) return null;
  // The API needs alternating roles that start with the visitor. Merge repeats and drop leading assistant lines.
  const merged: { role: "user" | "assistant"; content: string }[] = [];
  for (const m of history) {
    const last = merged[merged.length - 1];
    if (last && last.role === m.role) last.content += `\n${m.content}`;
    else merged.push({ ...m });
  }
  while (merged.length && merged[0].role !== "user") merged.shift();
  if (!merged.length || merged[merged.length - 1].role !== "user") return null;

  const a = ASSISTANTS[key];
  const system = `You are the ${a.name} for 3MIN SCALP, a MetaTrader 5 Expert Advisor and TradingView indicator website.\n${a.role}\n\nFacts:\n${a.facts}\n\nFAQ:\n${FAQ}\n\n${GLOBAL_RULES}`;
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      // Higher limit so replies in languages that use more tokens (e.g. Hindi, Arabic, Chinese) are not cut off.
      body: JSON.stringify({ model: MODEL, max_tokens: 700, system, messages: merged }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;
    const j = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = (j.content ?? []).filter((c) => c.type === "text").map((c) => c.text ?? "").join("").trim();
    return text ? text.slice(0, 1500) : null;
  } catch (e) {
    console.error("aiReply", e);
    return null;
  }
}
