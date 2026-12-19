import Link from "next/link";
import { plans, PRICING_NOTE, indicator, indicatorEnabled, indicatorPlanAvailable, indicatorPlanPrice, type Plan } from "@/lib/config/pricing";
import { IconCheck } from "@/components/ui/Icons";
import { PlanTable, Included } from "@/components/sections/PlanTable";
import { MT5Mark, TradingViewMark } from "@/components/ui/BrandMarks";
import { LicensePreview } from "@/components/sections/LicensePreview";

function PricingCard({ plan }: { plan: Plan }) {
  return (
    <article className={`card relative flex flex-col ${plan.highlight ? "border-accent/50 shadow-glow" : ""}`} data-reveal>
      <LicensePreview tone={plan.highlight ? "gold" : "green"} label={plan.name} access={plan.highlight ? "Lifetime" : "Monthly"} />
      <Link href={`/checkout?plan=${plan.id}`} className={`btn mt-6 w-full ${plan.highlight ? "btn-primary" : "btn-ghost"}`}>
        Get this
      </Link>
      <p className="mt-2 text-center text-xs text-muted">Pay with crypto</p>
      <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
        <p className="eyebrow">{plan.name}</p>
        {plan.highlight && <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-bg">Best value</span>}
      </div>
      <p className="mt-5 flex items-baseline gap-2">
        <span className="text-4xl font-bold sm:text-5xl">{plan.priceLabel}</span>
        <span className="text-sm text-muted">{plan.cadence}</span>
      </p>
      {plan.highlight && (
        <p className="mt-2 text-sm text-muted">
          Costs the same as {Math.round(plans.lifetime.priceUsd / plans.monthly.priceUsd)} months of monthly access.
        </p>
      )}
      <ul className="mt-6 flex-1 space-y-3 text-sm">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-ink/90">
            <IconCheck className="mt-0.5 shrink-0 text-accent" width={16} height={16} />
            {f}
          </li>
        ))}
      </ul>
    </article>
  );
}

export function Pricing() {
  return (
    <div>
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        <PricingCard plan={plans.monthly} />
        <PricingCard plan={plans.lifetime} />
      </div>
      <PlanTable
        mark={<MT5Mark />}
        name="3MIN SCALP EA"
        monthlyHref="/checkout?plan=monthly"
        lifetimeHref="/checkout?plan=lifetime"
        rows={[
          { label: "Price", monthly: plans.monthly.priceLabel, lifetime: plans.lifetime.priceLabel },
          { label: "Platform", monthly: "MetaTrader 5", lifetime: "MetaTrader 5" },
          { label: "Instruments", monthly: "EURUSD, GBPUSD, XAUUSD", lifetime: "EURUSD, GBPUSD, XAUUSD" },
          { label: "Licence", monthly: "Monthly access", lifetime: "Lifetime access" },
          { label: "Payment", monthly: "Crypto only", lifetime: "Crypto only" },
        ]}
      />
      <p className="mt-6 text-center text-xs text-muted">{PRICING_NOTE} Payment accepted in cryptocurrency only.</p>
    </div>
  );
}

export function IndicatorPricing() {
  if (!indicatorEnabled) {
    return (
      <div className="card mx-auto mt-12 max-w-xl text-center">
        <p className="eyebrow">Coming soon</p>
        <h3 className="mt-3 text-xl font-semibold">{indicator.name}</h3>
        <p className="mt-3 text-sm text-muted">{indicator.tagline} It is not on sale yet. Ask us in the live chat to be told when it is.</p>
      </div>
    );
  }
  const features = ["Invite-only TradingView script", "Added to your TradingView username", "Setup guide in your dashboard", "Customer support by live chat"];
  const list = (["monthly", "lifetime"] as const).filter(indicatorPlanAvailable);
  return (
    <div>
      <p className="mt-10 text-center text-sm text-muted">{indicator.tagline}</p>
      <div className={`mt-6 grid gap-5 ${list.length > 1 ? "md:grid-cols-2" : "mx-auto max-w-md"}`}>
        {list.map((id) => (
          <article key={id} className={`card flex flex-col ${id === "lifetime" ? "border-accent/50 shadow-glow" : ""}`} data-reveal>
            <LicensePreview tone={id === "lifetime" ? "gold" : "green"} label={id === "monthly" ? "Monthly" : "Lifetime"} access={id === "monthly" ? "30 days per month bought" : "No expiry"} />
            <Link href={`/checkout?product=indicator&plan=${id}`} className={`btn mt-6 w-full ${id === "lifetime" ? "btn-primary" : "btn-ghost"}`}>Get this</Link>
            <p className="mt-2 text-center text-xs text-muted">Pay with crypto</p>
            <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
              <p className="eyebrow">{id === "monthly" ? "Monthly" : "Lifetime"}</p>
            </div>
            <p className="mt-4 flex items-baseline gap-2"><span className="text-4xl font-bold sm:text-5xl">${indicatorPlanPrice(id)}</span><span className="text-sm text-muted">{id === "monthly" ? "per month" : "one time"}</span></p>
            <ul className="mt-6 flex-1 space-y-3 text-sm">
              {features.map((f) => (<li key={f} className="flex items-start gap-2.5 text-ink/90"><IconCheck className="mt-0.5 shrink-0 text-accent" width={16} height={16} />{f}</li>))}
            </ul>
          </article>
        ))}
      </div>
      {list.length === 2 && <PlanTable
        mark={<TradingViewMark />}
        name={indicator.name}
        monthlyHref="/checkout?product=indicator&plan=monthly"
        lifetimeHref="/checkout?product=indicator&plan=lifetime"
        rows={[
          { label: "Price", monthly: `$${indicatorPlanPrice("monthly")}`, lifetime: `$${indicatorPlanPrice("lifetime")}` },
          { label: "Platform", monthly: "TradingView", lifetime: "TradingView" },
          { label: "Access", monthly: <Included />, lifetime: <Included /> },
          { label: "Access length", monthly: "30 days per month bought", lifetime: "No expiry for the current indicator" },
          { label: "Renewal", monthly: "Manual, from your dashboard", lifetime: "Not needed" },
          { label: "Setup guide and support", monthly: <Included />, lifetime: <Included /> },
        ]}
      />}
      <p className="mt-6 text-center text-xs text-muted">Access is added by hand after the payment is confirmed. Payment accepted in cryptocurrency only.</p>
    </div>
  );
}
