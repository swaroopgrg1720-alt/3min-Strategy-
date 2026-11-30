import { IconCheck } from "@/components/ui/Icons";

/** Only features the site really has. Do not add claims here without the matching feature. */
const points = [
  ["Clear pricing", "Monthly or lifetime. The price is shown before you pay, with no hidden fees."],
  ["Crypto payments", "Pay with cryptocurrency. Each order is checked against the exact amount before access is given."],
  ["Instant license for the EA", "After payment your license key appears in your dashboard, with an expiry countdown and your MT5 account."],
  ["Renew in one step", "Renewals add time to the same license or access, so you keep the same key and setup."],
  ["Live chat", "Ask a question on any page. Common questions get an instant answer, and a person replies to the rest."],
  ["Honest about risk", "No promised profits. Results are shown only when they can be checked, with the test method."],
];

export function WhyUs({ title = "Why traders choose us", text }: { title?: string; text?: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {points.map(([t, d]) => (
        <article key={t} className="card transition hover:-translate-y-0.5 hover:border-accent/40" data-reveal>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest/60 text-accent"><IconCheck width={18} height={18} /></span>
          <h3 className="mt-4 text-lg font-semibold">{t}</h3>
          <p className="mt-2 text-sm text-muted">{d}</p>
        </article>
      ))}
    </div>
  );
}
