import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/SectionHeading";
import { indicator, indicatorPlanPrice } from "@/lib/config/pricing";
import { indicatorContent as C } from "@/lib/config/indicator-content";

export const metadata: Metadata = { title: "Indicator FAQ", alternates: { canonical: "/indicator/faq" }, description: "Questions about the 3 MIN SCALP TradingView indicator: access, setup, pricing and support." };

const faqs: [string, string][] = [
  ["What is the TradingView indicator?", `${indicator.name} is an invite-only TradingView script built for the ${C.primaryTimeframe} chart and the New York session. It combines trend analysis, technical analysis and breakout conditions to show potential buy and sell signals with entry, stop loss and take profit levels. It is an analysis tool and does not place trades for you.`],
  ["How does the strategy behind the signals work?", "It combines three layers. The trend on a higher timeframe sets the direction, technical analysis confirms the setup, and the 3-minute system finds the entry. The indicator then shows the entry, exit, stop loss and take profit levels on your chart, plus its advanced features."],
  ["What is the difference between the indicator and the EA?", "The indicator runs on TradingView and shows the setups and levels for you to trade yourself. The MT5 EA uses the same approach but places the trades automatically."],
  ["How do I get access after paying?", "Once your payment is confirmed we add the TradingView username you entered at checkout. This is done by hand. Your dashboard changes from Pending to Active when it is ready."],
  ["Do I need a TradingView account?", "Yes. Access is given to a TradingView username, so you need an account. Check TradingView's own plans for what your plan allows."],
  ["Does it place trades automatically?", "No. It is an indicator on a chart. You decide and place every trade yourself."],
  ["Does it show buy and sell signals?", "Yes. It shows directional buy and sell signals on the chart, and supported setups can display entry, stop loss and take profit levels. Signals are potential setups, not guarantees."],
  ["Which markets does it support?", "It can be used across many instruments and asset classes. It is primarily designed and developed with XAU/USD (Gold) in mind."],
  ["Does it work on mobile?", "Yes. It works on the TradingView mobile app."],
  ["Is there a monthly plan and a lifetime plan?", "Yes. Monthly access lasts 30 days per month bought. Lifetime is a one-time payment for the current indicator."],
  ["Does my subscription renew by itself?", "No. Payments are made in crypto, so nothing is charged automatically. You renew from your dashboard when you want more time."],
  ["What happens when my access expires?", "Your access is removed from the TradingView script. Renew from your dashboard and the time is added to the same username."],
  ["Can I change my TradingView username?", "Contact support through the live chat with your order number."],
  ["Can I share my access?", "No. Access belongs to one TradingView username."],
  ["What is the refund policy?", "Please read the refund policy page before you buy."],
  ["How do I contact support?", "Use the live chat on this site or the contact page."],
  ["Is trading risky?", "Yes. Trading involves substantial risk, and this indicator does not guarantee profits."],
];

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="TradingView indicator" title="Indicator FAQ" text="Answers about access, setup, pricing and support." />
      <section className="section pt-0">
        <div className="container-x max-w-3xl">
          <div className="divide-y divide-line rounded-3xl border border-line bg-bg2/60">
            {faqs.map(([q, a]) => (
              <details key={q} className="group px-5 py-4 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {q}
                  <span aria-hidden="true" className="text-accent transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{a}</p>
              </details>
            ))}
          </div>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/indicator#pricing" className="btn btn-primary">View pricing</Link>
            <Link href="/indicator/setup" className="btn btn-ghost">Setup guide</Link>
            <Link href="/contact" className="btn btn-ghost">Contact support</Link>
          </div>
        </div>
      </section>
    </>
  );
}
