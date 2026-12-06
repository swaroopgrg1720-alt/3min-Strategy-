/** Shared by the chat console and Settings. Plain data and helpers, safe for client code. */
export interface Macro { id: string; title: string; body: string; category: string; updated_at?: string }

export const MACRO_LIMITS = { title: 60, body: 2000, category: 40 } as const;

/** Starter set offered once in Settings. The team can edit or delete any of these. */
export const STARTER_MACROS: Omit<Macro, "id">[] = [
  { category: "Greetings", title: "Thanks for waiting", body: "Hi {{first_name}}, thanks for waiting. We are looking into this and will reply here as soon as we have an answer." },
  { category: "Greetings", title: "Happy to help", body: "Hi {{first_name}}, thanks for getting in touch. Happy to help. What are you trying to do?" },
  { category: "Setup", title: "Install the EA", body: "Hi {{first_name}}, here is the setup in short: copy the EA into your MetaTrader 5 Experts folder, restart MT5, then attach it to a chart. Tell us which step you are stuck on." },
  { category: "Setup", title: "Log in to MT5", body: "Hi {{first_name}}, open MetaTrader 5 and choose Login to an existing account. Search for the exact server name from your credentials email, then enter your account ID and password. Trading accounts are used in MT5, not on the MetaQuotes website." },
  { category: "Payments", title: "Payment received", body: "Hi {{first_name}}, we can see your payment. Your licence is sent to the email you used at checkout. If you do not see it, check your spam folder." },
  { category: "Payments", title: "Order email", body: "Hi {{first_name}}, could you send the email you used at checkout, so we can find your order?" },
  { category: "Closing", title: "Anything else?", body: "Hi {{first_name}}, is there anything else we can help with? If not, we will close this chat, and you can message us again any time." },
];

/** Replaces {{first_name}}, {{name}} and {{email}} with the visitor's details. */
export function fillMacro(body: string, v: { name?: string | null; email?: string | null }): string {
  const name = (v.name ?? "").trim();
  const first = name.split(/\s+/)[0] || "there";
  return body
    .replace(/\{\{\s*first_name\s*\}\}/g, first)
    .replace(/\{\{\s*name\s*\}\}/g, name || first)
    .replace(/\{\{\s*email\s*\}\}/g, v.email ?? "");
}
