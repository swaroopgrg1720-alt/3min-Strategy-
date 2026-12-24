import "server-only";

/** Fixed, human-written answers. No AI: the visitor only ever gets text you approved. Edit freely. */
const MORE = "\n\nStill need help? Reply here and our team will take over.";

const RULES: { match: RegExp; answer: string }[] = [
  { match: /\b(human|real person|agent|representative|talk to (someone|a person)|speak to)\b/i,
    answer: "Of course. A team member will reply here as soon as possible. You can add details while you wait." },
  { match: /\b(refund|money back|chargeback|cancel(l)?ation)\b/i,
    answer: "Our refund terms are on the Refund Policy page (/refund-policy), which is still a draft. Tell us your account email and a team member will reply." },
  { match: /\b(payout|withdraw|withdrawal|profit split)\b/i,
    answer: "Payout rules have not been published yet. A payout will only be possible when an account meets the published rules, and each request is reviewed." + MORE },
  { match: /\b(rule|rules|drawdown|profit target|trading days|leverage|news trading|consistency)\b/i,
    answer: "The Trading Rules page (/trading-rules) explains what each rule measures. The final figures have not been published yet." + MORE },
  { match: /\b(price|pricing|cost|how much|challenge|1.?step|2.?step|buy|purchase)\b/i,
    answer: "We are preparing 1-Step and 2-Step simulated trading challenges (/challenges). Purchases are not open yet and prices are not final." + MORE },
  { match: /\b(real money|live account|simulated|demo|scam|legit|guarantee|guaranteed)\b/i,
    answer: "Challenge and funded-stage accounts are simulated. No profit or payout is guaranteed, and a challenge fee can be lost. See /risk-disclosure." + MORE },
  { match: /\b(login|log in|sign in|password|register|sign up|account)\b/i,
    answer: "You can register or sign in at /login. If you forgot your password, use \"Forgot password\" there." + MORE },
  { match: /^(hi|hello|hey|hii+|good (morning|afternoon|evening)|yo)\b[\s!.?]*$/i,
    answer: "Hello! Ask your question here and we will help. You can ask about challenges, rules or your account." },
];

export const ACK = "Thanks for your message. We have received it and a team member will reply here as soon as possible. You can add more details while you wait.";

export function faqAnswer(text: string): string | null {
  const t = text.trim();
  for (const r of RULES) if (r.match.test(t)) return r.answer;
  return null;
}
