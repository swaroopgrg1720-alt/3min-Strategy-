import type { Metadata } from "next";
import { ResultsSection } from "@/components/results/ResultsSection";
import type { ResultsData } from "@/lib/config/results";

export const metadata: Metadata = { title: "Results layout preview", robots: { index: false, follow: false } };

const demo: ResultsData = {
  heading: "Results",
  method: "Placeholder text. Your own test method goes here: market, timeframe, period and whether costs are included.",
  stats: [
    { label: "Stat one", value: 61.2, decimals: 1, suffix: "%", hint: "Short note" },
    { label: "Stat two", value: 1234 }, { label: "Stat three", value: 1.5, decimals: 2 },
    { label: "Stat four", value: 56 }, { label: "Stat five", value: 7, suffix: " min" }, { label: "Stat six", value: 89 },
  ],
  slides: [1, 2, 3, 4, 5].map((n) => ({ title: `Card ${n}`, text: "Placeholder text. Explain one idea behind the indicator here." })),
};
const shown = { ...demo, stats: demo.stats.map((s, i) => ({ ...s, value: [61.2, 1234, 1.5, 56, 7, 89][i] })) };

export default function Page() { return <ResultsSection data={shown} preview />; }
