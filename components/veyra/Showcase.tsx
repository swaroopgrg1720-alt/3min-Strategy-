import { PRODUCT_TYPES, ruleRows, usd, type ChallengeProduct } from "@/lib/challenges/shared";

const first = (products: ChallengeProduct[]) =>
  PRODUCT_TYPES.map((t) => ({ ...t, p: products.filter((x) => x.type === t.type).sort((a, b) => a.accountSize - b.accountSize)[0] })).filter((t) => t.p);

/** Key facts, read from the catalogue. */
export function Stats({ products }: { products: ChallengeProduct[] }) {
  const sizes = products.map((p) => p.accountSize);
  const stats = [
    [`${usd(Math.min(...products.map((p) => p.priceUsd)))}`, "Lowest challenge fee"],
    [`$${Math.max(...sizes) / 1000}K`, "Largest simulated account"],
    [`${Math.max(...products.map((p) => p.profitSplit))}%`, "Profit split"],
    [String(new Set(products.map((p) => p.type)).size), "Ways to start"],
  ];
  return (
    <div className="border-y border-line bg-bg2/50">
      <dl className="container-x grid grid-cols-2 gap-y-6 py-8 md:grid-cols-4">
        {stats.map(([v, k]) => (
          <div key={k} className="text-center" data-reveal>
            <dd className="stat-figure">{v}</dd>
            <dt className="mt-1 text-sm text-muted">{k}</dt>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** The route through each product, as a connected path. */
export function Journeys({ products }: { products: ChallengeProduct[] }) {
  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-3">
      {first(products).map(({ type, name, p }) => {
        const payout: [string, string] = ["Request a payout", `Each request is reviewed. Your split is ${p.profitSplit}%.`];
        const steps: [string, string][] = type === "two_step"
          ? [["Phase 1", `Reach ${p.phase1Target}% over at least ${p.minTradingDays} trading days.`], ["Phase 2", `Reach ${p.phase2Target}% over at least ${p.minTradingDays} trading days.`], ["Funded simulated account", "Keep trading inside the loss limits."], payout]
          : type === "one_step"
            ? [["Evaluation", `Reach ${p.phase1Target}% over at least ${p.minTradingDays} trading days.`], ["Funded simulated account", "Keep trading inside the loss limits."], payout]
            : [["Funded simulated account", "Access starts straight away, with no evaluation."], [`${p.minTradingDays} valid trading days`, `Needed before the first payout. A ${p.consistencyPct}% consistency rule applies.`], payout];
        return (
          <article key={type} className="card" data-reveal>
            <h3 className="text-xl font-bold">{name}</h3>
            <ol className="journey mt-6">
              {steps.map(([title, text]) => (
                <li key={title}>
                  <h4 className="font-semibold">{title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
                </li>
              ))}
            </ol>
          </article>
        );
      })}
    </div>
  );
}

/** Every rule side by side. */
export function CompareRules({ products }: { products: ChallengeProduct[] }) {
  const cols = first(products).map((t) => ({ name: t.name.replace(" Challenge", ""), p: t.p }));
  const rows: [string, (p: ChallengeProduct) => string | null][] = [
    ["Profit target", (p) => (p.type === "direct" ? "None" : p.phase2Target ? `${p.phase1Target}% then ${p.phase2Target}%` : `${p.phase1Target}%`)],
    ["Daily drawdown", (p) => `${p.dailyDrawdown}%`],
    ["Maximum drawdown", (p) => `${p.maxDrawdown}%${p.maxTrailing ? " trailing" : ""}`],
    ["Minimum trading days", (p) => (p.type === "direct" ? `${p.minTradingDays} before first payout` : p.type === "two_step" ? `${p.minTradingDays} per phase` : String(p.minTradingDays))],
    ["Consistency rule", (p) => (p.consistencyPct === null ? null : `${p.consistencyPct}%`)],
    ["Profit split", (p) => `${p.profitSplit}%`],
    ["Evaluation period", (p) => (p.type === "direct" ? "No evaluation" : p.unlimitedPeriod ? "Unlimited" : null)],
  ];
  return (
    <div className="mt-10 overflow-x-auto rounded-3xl border border-line bg-bg2/70" data-reveal>
      <table className="w-full text-[13px] sm:text-sm">
        <caption className="sr-only">Rules of each product side by side</caption>
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="px-3 py-4 text-left font-semibold sm:px-6">Rule</th>
            {cols.map((c) => <th key={c.name} scope="col" className="px-1.5 py-4 text-center font-display font-bold sm:px-6 sm:text-base">{c.name}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map(([label, value]) => (
            <tr key={label} className="transition-colors hover:bg-forest/20">
              <th scope="row" className="px-3 py-3 text-left font-medium text-muted sm:px-6">{label}</th>
              {cols.map((c) => <td key={c.name} className="px-1.5 py-3 text-center font-semibold sm:px-6">{value(c.p) ?? <span className="text-muted" aria-label="Does not apply">–</span>}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const PAIRS = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD", "USD/CHF", "NZD/USD"];

/** Instruments planned for the terminal. No prices are shown because there is no live feed yet. */
export function Markets() {
  return (
    <section className="section overflow-hidden border-y border-line bg-bg2/40">
      <div className="container-x" data-reveal>
        <h2 className="text-2xl font-bold sm:text-4xl">Seven major forex pairs</h2>
        <p className="mt-3 max-w-xl text-muted">Planned for the VEYRA terminal: market orders with stop loss and take profit, on charts from 1 minute to 1 day. The terminal is not open yet.</p>
      </div>
      <div className="marquee mt-10">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0 gap-4 pr-4">
              {PAIRS.map((p) => <li key={p} className="rounded-2xl border border-line bg-bg px-8 py-5 font-display text-xl font-bold">{p}</li>)}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
