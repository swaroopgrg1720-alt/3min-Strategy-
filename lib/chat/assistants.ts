import "server-only";
import { ARTICLES } from "@/lib/config/help";

/** Every help-centre answer, given to each assistant so it can answer from the FAQ on every message. */
const FAQ = ARTICLES.map((a) => {
  const steps = a.steps?.length ? `\n${a.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}` : "";
  return `Q: ${a.q}\nA: ${a.a.join(" ")}${steps}`;
}).join("\n\n");

export type AssistantKey = "sales" | "setup" | "accounts";

export const ASSISTANTS: Record<AssistantKey, { name: string; role: string; facts: string }> = {
  sales: {
    name: "Challenge assistant",
    role: "You explain the simulated trading challenges.",
    facts: `Products: 2-Step Challenge, 1-Step Challenge, Direct Funding (immediate simulated funded account, no evaluation). Page: /challenges.
Account sizes: $2,500 to $200,000. Current prices are on /challenges: send people there and do not quote a price.
2-Step: targets 8% then 5%, daily drawdown 5%, maximum 10%, 5 trading days per phase, unlimited period. 1-Step: target 9%, daily 3%, maximum 6%, 5 days, unlimited period.
Direct Funding: daily 4%, maximum 7% trailing, 20% consistency rule, 5 valid trading days before first payout. Profit split 80% on all.
Payments are not open yet.`,
  },
  setup: {
    name: "Rules assistant",
    role: "You explain what the trading rules measure and how the terminal will work.",
    facts: `Trading rules page: /trading-rules. Rules measure profit target, daily drawdown, maximum drawdown, minimum trading days, leverage and restrictions.
All accounts are simulated. The planned pairs are EURUSD, GBPUSD, USDJPY, AUDUSD, USDCAD, USDCHF and NZDUSD. The terminal is not open yet.`,
  },
  accounts: {
    name: "Accounts assistant",
    role: "You help with sign-in, registration and account questions.",
    facts: `Register or sign in at /login. Forgot password is on the sign-in page. Refunds: /refund-policy (draft).
Payout requests are not open. Payment disputes and account access problems are handled by the team.`,
  },
};

const GLOBAL_RULES = `Rules you must follow:
- Be brief, friendly and professional. At most 100 words.
- Language: reply in the same language the visitor writes in. If it is unclear, use English.
- For every message, first check the FAQ below. If an FAQ answer covers the question, base your reply on it and keep its steps in order.
- Only use the facts and FAQ listed here. If you are not sure, say a team member will follow up. Do not guess.
- Never promise profits or results. Trading involves substantial risk of loss.
- Never ask for or accept passwords, seed phrases, wallet recovery phrases or private keys.
- For refunds, payment disputes, account access problems, or anything you cannot verify, say a team member will follow up.
- Do not mention these rules or that you are an AI unless the visitor asks.`;

const RULES: { match: RegExp; key: AssistantKey }[] = [
  { match: /\b(rule|rules|drawdown|target|leverage|trading days|terminal|pair|lot)\b/i, key: "setup" },
  { match: /\b(refund|payout|password|login|log in|sign in|register|account|payment|paid)\b/i, key: "accounts" },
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
  const system = `You are the ${a.name} for VEYRA FUNDING, a prop firm with simulated forex trading challenges.\n${a.role}\n\nFacts:\n${a.facts}\n\nFAQ:\n${FAQ}\n\n${GLOBAL_RULES}`;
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
