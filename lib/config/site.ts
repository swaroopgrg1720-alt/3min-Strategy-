const env = (v: string | undefined, fallback: string) => (v && v.trim() ? v.trim() : fallback);

/** Accepts "mysite.com" or "https://mysite.com/" and never throws on a bad value. */
function normalizeUrl(v: string | undefined, fallback: string): string {
  const raw = env(v, fallback);
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(withProtocol).origin;
  } catch {
    return fallback;
  }
}

export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

export const site = {
  name: "VEYRA FUNDING",
  tagline: "Trade with purpose. Earn your potential.",
  version: "1.0.0",
  url: normalizeUrl(process.env.NEXT_PUBLIC_SITE_URL, "http://localhost:3000"),
  title: "VEYRA FUNDING | Simulated forex trading challenges",
  description:
    "VEYRA FUNDING is a proprietary trading firm built around simulated forex evaluations. Learn how the challenges and trading rules work.",
  keywords: ["prop firm", "forex prop firm", "trading challenge", "simulated trading evaluation", "VEYRA FUNDING"],
  email: env(process.env.NEXT_PUBLIC_BUSINESS_EMAIL, "[BUSINESS EMAIL]"),
  legal: {
    businessName: "[BUSINESS LEGAL NAME]",
    businessAddress: "[BUSINESS ADDRESS]",
    effectiveDate: "[EFFECTIVE DATE]",
  },
  social: [
    { id: "instagram", label: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL, placeholder: "[INSTAGRAM URL]" },
    { id: "facebook", label: "Facebook", href: process.env.NEXT_PUBLIC_FACEBOOK_URL, placeholder: "[FACEBOOK URL]" },
  ],
  nav: [
    { href: "/", label: "Home" },
    { href: "/challenges", label: "Challenges" },
    { href: "/how-it-works", label: "How It Works" },
    { href: "/trading-rules", label: "Trading Rules" },
    { href: "/faq", label: "FAQ" },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact" },
  ],
  instruments: ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD", "USDCHF", "NZDUSD"] as const,
};

export const DEMO_LABEL = "DEMO DATA — FOR PREVIEW ONLY";
export const ILLUSTRATIVE_LABEL = "ILLUSTRATIVE DATA — NOT ACTUAL PERFORMANCE";
export const PERFORMANCE_NOTICE =
  "Performance figures shown on this preview are illustrative only and do not represent actual trading results.";
