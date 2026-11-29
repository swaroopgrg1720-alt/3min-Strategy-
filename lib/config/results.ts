/**
 * YOUR numbers go here. Leave a list empty and that part stays hidden on the site.
 * Only add figures you can prove (backtest report, Myfxbook, FX Blue) and say how they were tested in `method`.
 */
export interface Stat { label: string; value: number; decimals?: number; prefix?: string; suffix?: string; hint?: string }
export interface Slide { title: string; text: string }
export interface ResultsData { heading: string; method: string; stats: Stat[]; slides: Slide[] }

export const indicatorResults: ResultsData = {
  heading: "Results",
  /** Example: "Backtest on XAU/USD, 3 minute chart, Jan 2020 to Oct 2026, costs included." */
  method: "",
  /** Example: { label: "Win rate", value: 61.2, decimals: 1, suffix: "%" } */
  stats: [],
  /** Example: { title: "Trend first", text: "..." } */
  slides: [],
};

/** MT5 EA results shown on the home page. Same rules: empty lists stay hidden. */
export const eaResults: ResultsData = {
  heading: "Results",
  method: "",
  stats: [],
  slides: [],
};
