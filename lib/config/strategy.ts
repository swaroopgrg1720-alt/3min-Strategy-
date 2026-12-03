/**
 * Plain-language description of how the system works, shared by the home page, /how-it-works and /indicator.
 * By design there are no performance figures here. Do not add any without verified data.
 */
export const strategyLayers = [
  {
    n: "01",
    title: "Higher-timeframe trend",
    text: "The system starts with the bigger picture. The trend on a higher timeframe sets the direction, so it looks for setups that agree with the market's dominant move instead of fighting it.",
  },
  {
    n: "02",
    title: "Technical analysis",
    text: "Price action and technical analysis confirm that conditions suit a setup, and show where the idea is proven wrong. That point is where the stop loss goes.",
  },
  {
    n: "03",
    title: "The 3-minute system",
    text: "When the trend and the analysis agree, the 3-minute system finds the exact entry and sets the stop loss and take profit levels.",
  },
];

export const strategyOutcome = {
  ea: {
    title: "Then the EA trades for you",
    text: "On MetaTrader 5, while the platform is running, the EA places the order automatically with its stop loss and take profit attached.",
  },
  indicator: {
    title: "Then you see it on your chart",
    text: "On TradingView the indicator draws the entry, exit, stop loss and take profit on your chart, together with its advanced features. You decide whether to take the trade and place it yourself.",
  },
};

export const strategyNote =
  "This describes the approach, not a promise of results. Trading involves substantial risk and no profits are guaranteed.";

export const strategyFaqs: { q: string; a: string }[] = [
  {
    q: "How does the strategy work?",
    a: "It combines three layers. The trend on a higher timeframe sets the direction, technical analysis confirms the setup, and the 3-minute system finds the entry and sets the stop loss and take profit.",
  },
  {
    q: "Does the EA trade automatically?",
    a: "Yes. While MetaTrader 5 is running with the EA attached, it places orders by itself, each with a stop loss and take profit. A VPS is recommended so it can run without interruption.",
  },
  {
    q: "What does the TradingView indicator do?",
    a: "It uses the same approach to show you setups on your chart: entry, exit, stop loss and take profit levels, plus advanced features. It does not place trades. You decide and place them yourself.",
  },
  {
    q: "What is the difference between the EA and the indicator?",
    a: "The EA runs on MetaTrader 5 and trades automatically. The indicator runs on TradingView and shows the levels for you to trade manually. Choose the one that fits how you like to trade.",
  },
  {
    q: "Which timeframe is it built for?",
    a: "Entries are built on the 3-minute chart, and the higher-timeframe trend is used as a filter.",
  },
];
