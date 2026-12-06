/**
 * Help centre content. Every answer repeats only what the site already says. Edit wording freely.
 * Keep claims honest: no profit promises, and say a person will follow up when unsure.
 */
export type Article = { id: string; cat: string; q: string; a: string[]; steps?: string[] };

export const HELP_CATEGORIES = [
  { id: "start", title: "Getting started" },
  { id: "ea", title: "MT5 Expert Advisor" },
  { id: "ind", title: "TradingView indicator" },
  { id: "pay", title: "Payments and licences" },
  { id: "acc", title: "Account" },
] as const;

export const ARTICLES: Article[] = [
  { id: "what-is", cat: "start", q: "What is 3MIN SCALP?", a: [
    "3MIN SCALP is a MetaTrader 5 Expert Advisor (EA) for EURUSD, GBPUSD and XAUUSD. It places trades for you in MetaTrader 5, with stop loss and take profit attached.",
    "There is also a TradingView indicator that draws entries and levels on your chart. You decide and place those trades yourself.",
    "No profits are guaranteed. Trading involves substantial risk, so test on a demo account first.",
  ] },
  { id: "ea-or-ind", cat: "start", q: "Which one should I choose, the EA or the indicator?", a: [
    "Choose the EA if you want trades placed automatically in MetaTrader 5. Choose the indicator if you use TradingView and want to place trades yourself.",
    "The comparison page shows both side by side, with prices.",
  ] },
  { id: "ea-install", cat: "ea", q: "How do I install the EA?", a: [
    "After your payment is confirmed, download the EX5 file from your dashboard, then copy it into MetaTrader 5 with these steps.",
  ], steps: [
    "Open MetaTrader 5.", "Click File, then Open Data Folder.", "Open MQL5, then open Experts.", "Place the EX5 file inside the Experts folder.",
    "Restart MT5, or refresh the Navigator.", "Find 3MIN SCALP in the Navigator.", "Attach it to a supported chart (EURUSD, GBPUSD or XAUUSD).",
    "Enable Algo Trading.", "Check the EA is running (the smiley face at the top right of the chart).",
  ] },
  { id: "ea-not-trading", cat: "ea", q: "The EA is attached but not trading. What should I check?", a: [
    "Check these first:",
  ], steps: [
    "Algo Trading is switched on in the MetaTrader 5 toolbar.",
    "The EA is attached to a supported chart and the smiley face is showing.",
    "MetaTrader 5 is open and connected to your broker. A VPS helps keep it running.",
    "Open the Experts and Journal tabs. Look for error messages and note the time and text.",
    "If it still does not work, send us the message from the Experts tab in chat.",
  ] },
  { id: "ea-account", cat: "ea", q: "Which MT5 account can I use my licence on?", a: [
    "Your licence key is tied to the first MT5 account you use it on.",
    "To move it to a different MT5 account, contact us in chat with your order email. Our team will help.",
  ] },
  { id: "ind-add", cat: "ind", q: "How do I add the TradingView indicator?", a: [
    "Once your status in the dashboard shows Active, follow these steps.",
  ], steps: [
    "Sign in to TradingView with the username you gave at checkout.", "Open a chart of the symbol you trade. The indicator is built for the 3 minute chart.",
    "Tap Indicators, choose Invite-only scripts, then tap the indicator to add it.", "Open the settings (gear icon) to adjust what you need.",
  ] },
  { id: "ind-pending", cat: "ind", q: "My indicator status says Pending. What does that mean?", a: [
    "Pending means our team is still adding your TradingView username. It becomes Active when access is added. You do not need to do anything else.",
    "If it has been a long time, contact us in chat with your order email.",
  ] },
  { id: "pay-how", cat: "pay", q: "How do I pay?", a: [
    "We accept cryptocurrency only, through the secure CryptoPayr checkout on our site. Choose a product and plan, then follow the payment steps on screen.",
    "Your access is added once the payment is confirmed on the network. This can take a few minutes.",
  ] },
  { id: "pay-missing", cat: "pay", q: "I paid but my access has not appeared", a: [
    "Payments can take a few minutes to confirm on the network. Check your Payments history in Settings first.",
    "If it has been longer, contact us in chat with your order email and the time you paid. Never share your wallet recovery phrase or private keys.",
  ] },
  { id: "pay-renew", cat: "pay", q: "How do I renew my licence?", a: [
    "Sign in, open Dashboard, then Renew, and choose your licence. Renewing extends the same licence and does not create a new one.",
  ] },
  { id: "pay-refund", cat: "pay", q: "Can I get a refund?", a: [
    "Our refund terms are on the Refund Policy page. Please read them before you buy. If you have a problem with an order, contact us with your order email and we will review it.",
  ] },
  { id: "acc-signin", cat: "acc", q: "I cannot sign in", a: [
    "Use Forgot password on the sign-in page to reset your password by email.",
    "If the reset email does not arrive, check your spam folder, then contact us in chat.",
  ] },
  { id: "acc-password", cat: "acc", q: "How do I change my password?", a: [
    "Sign in, open Settings, then Security, and enter your current and new password.",
  ] },
];

export const QUICK_QUESTIONS = ["How do I install the EA?", "How do I pay?", "How do I add the indicator?", "How do I renew my licence?"];
