import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/SectionHeading";
import { plans } from "@/lib/config/pricing";
import { indicatorPlanPrice } from "@/lib/config/pricing";

export const metadata: Metadata = { title: "Compare EA and indicator", alternates: { canonical: "/compare" }, description: "Compare the 3MIN SCALP MT5 Expert Advisor with the TradingView indicator: how each works, setup, pricing and FAQ." };

const rows: { label: string; ea: string; ind: string }[] = [
  { label: "What it is", ea: "Expert Advisor for MetaTrader 5", ind: "Invite-only script for TradingView" },
  { label: "Who places the trade", ea: "The EA places orders automatically", ind: "You decide and place the trade yourself" },
  { label: "Platform", ea: "MetaTrader 5", ind: "TradingView" },
  { label: "Instruments", ea: "EURUSD, GBPUSD, XAUUSD", ind: "XAU/USD (Gold)" },
  { label: "Monthly price", ea: `$${plans.monthly.priceUsd}`, ind: `$${indicatorPlanPrice("monthly")}` },
  { label: "Lifetime price", ea: `$${plans.lifetime.priceUsd}`, ind: `$${indicatorPlanPrice("lifetime")}` },
  { label: "Setup guide", ea: "Documentation", ind: "Indicator setup guide" },
  { label: "Questions", ea: "EA FAQ", ind: "Indicator FAQ" },
];

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Compare" title="EA or indicator?" text="Both use the same three-layer approach. The difference is who places the trade." />
      <section className="section pt-0">
        <div className="container-x">
          <div className="overflow-x-auto rounded-3xl border border-line bg-bg2">
            <table className="w-full min-w-[560px] text-left text-[15px]">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="px-5 py-4 font-medium text-muted">&nbsp;</th>
                  <th scope="col" className="px-5 py-4 font-display text-lg font-semibold text-accent">MT5 EA</th>
                  <th scope="col" className="px-5 py-4 font-display text-lg font-semibold text-blue">TradingView indicator</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label} className="border-b border-line last:border-0">
                    <th scope="row" className="px-5 py-4 align-top font-medium text-muted">{r.label}</th>
                    <td className="px-5 py-4 align-top">{r.ea}</td>
                    <td className="px-5 py-4 align-top">{r.ind}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <Link href="/ea/faq" className="card card-hover"><p className="font-display text-lg font-semibold text-accent">MT5 Expert Advisor</p><p className="mt-2 text-sm text-muted">Platform, setup, access and payments.</p><p className="mt-5 text-sm font-semibold">EA FAQ →</p></Link>
            <Link href="/indicator/faq" className="card card-hover"><p className="font-display text-lg font-semibold text-blue">TradingView indicator</p><p className="mt-2 text-sm text-muted">Access, setup, pricing and support.</p><p className="mt-5 text-sm font-semibold">Indicator FAQ →</p></Link>
          </div>
          <p className="mt-8 text-sm text-muted">Trading involves substantial risk of loss. No profits are guaranteed.</p>
        </div>
      </section>
    </>
  );
}
