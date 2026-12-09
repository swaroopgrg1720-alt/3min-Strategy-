/**
 * Educational articles. These describe general trading and platform concepts only.
 * They make no profit claims and do not describe any performance of 3MIN SCALP.
 */
import { morePosts } from "./blog-more";
export type Block = { h?: string; p?: string; ul?: string[] };
export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string; // YYYY-MM-DD
  minutes: number;
  tag: string;
  body: Block[];
};

const basePosts: Post[] = [
  {
    slug: "what-a-stop-loss-does",
    title: "What a stop loss actually does",
    excerpt: "A stop loss is a pre-set price where a trade closes. Here is what it protects against, and what it cannot do.",
    date: "2026-12-05",
    minutes: 4,
    tag: "Risk basics",
    body: [
      { p: "A stop loss is an order attached to a trade that closes the position when price moves against you to a set level. It turns an open-ended risk into a known one, before you know how the trade will end." },
      { h: "Why it matters", p: "Without a stop, a losing trade can keep losing while you wait for it to recover. A stop makes the loss size decided in advance, so one bad trade cannot quietly grow into a large one." },
      { h: "Where to place it", p: "A common approach is to place the stop at the point where the trade idea is proven wrong, not at a random distance. For example, below a recent swing low for a buy trade. The right level depends on the market and your plan, so test it before you rely on it." },
      { h: "What a stop loss cannot do", p: "A stop is not a guarantee. In fast markets, price can jump past the level, and the trade may close at a worse price. This is called slippage. Gaps can also happen when the market is closed or during news." },
      { h: "A simple habit", ul: ["Decide the stop before you enter, never after.", "Work out the money at risk and check it fits your plan.", "Never move a stop further away to avoid a loss."] },
      { p: "This article is general education, not financial advice. Trading involves substantial risk of loss." },
    ],
  },
  {
    slug: "why-test-on-demo-first",
    title: "Why test any Expert Advisor on a demo account first",
    excerpt: "Before any automated system touches real money, you need to see how it behaves on your broker, your platform and your VPS.",
    date: "2026-12-04",
    minutes: 5,
    tag: "Getting started",
    body: [
      { p: "An Expert Advisor (EA) is a program that runs inside MetaTrader 5 and places trades for you. Every broker and every computer behaves a little differently, so the only reliable way to learn how an EA behaves in your setup is to run it and watch." },
      { h: "What to check on a demo account", ul: ["Trades open and close as the documentation describes.", "Stop loss and take profit are attached to each order.", "Spreads and commissions match what you expected.", "The EA keeps running through a restart of your computer or VPS."] },
      { h: "The strategy tester is not the same as live trading", p: "MetaTrader 5's Strategy Tester replays past prices. It is useful for checking that code runs, but it cannot fully copy live spreads, delays, or broker behaviour. Past replays never guarantee future results." },
      { h: "Keep a written log", p: "Note the date, the pair, the settings you used, and what happened. A short log makes it much easier to spot a problem, such as a broker that rejects orders at certain times." },
      { p: "General education only. No automated system can guarantee profits, and any EA can lose money. Start small and only risk what you can afford to lose." },
    ],
  },
  {
    slug: "spread-commission-slippage",
    title: "Spread, commission and slippage explained",
    excerpt: "The three hidden costs that affect every trade, and how to see them before you place an order.",
    date: "2026-12-03",
    minutes: 4,
    tag: "Trading costs",
    body: [
      { p: "Every trade has costs before the market moves in your favour. Knowing them helps you judge whether a setup is worth taking, and why a trade can look profitable on a chart but close differently in your account." },
      { h: "Spread", p: "The spread is the gap between the buy price (ask) and the sell price (bid). When you open a trade you start slightly behind by the size of the spread. Spreads widen during news and at quiet times of day." },
      { h: "Commission", p: "Some brokers charge a fixed commission per lot instead of, or in addition to, the spread. Check your broker's contract specifications before you start." },
      { h: "Slippage", p: "Slippage is the difference between the price you asked for and the price you got. It happens when the market moves between your request and the fill. It can help you or hurt you." },
      { h: "How to check them", p: "In MetaTrader 5, open the Market Watch window and look at the spread for each symbol. Your broker's website lists commissions. Watching these numbers for a week on a demo account is time well spent." },
      { p: "This is general education and not a recommendation to trade any instrument." },
    ],
  },
  {
    slug: "higher-timeframe-context",
    title: "Why the higher timeframe matters before a lower-timeframe entry",
    excerpt: "A small chart can show a clean signal while the bigger picture points the other way. Learn to check both before you act.",
    date: "2026-12-02",
    minutes: 5,
    tag: "Market structure",
    body: [
      { p: "A timeframe is the length of each candle on a chart. A 3-minute chart shows short moves in detail. A 1-hour or 4-hour chart shows the direction those short moves are part of." },
      { h: "Why context helps", p: "Many small signals fail because they point against the larger trend. Checking the higher timeframe first lets you ask a simple question: is this entry going with the dominant move, or against it?" },
      { h: "A simple checklist", ul: ["Identify the trend on a higher timeframe (up, down, or sideways).", "Look for entries that agree with that direction.", "Mark where the idea is proven wrong, and place the stop there.", "Decide your size before you press any button."] },
      { h: "Sideways markets", p: "When the higher timeframe has no clear direction, many traders take fewer trades or stand aside. Choosing not to trade is a valid decision." },
      { p: "General education only. Analysis like this can help you think, but it cannot predict what price will do." },
    ],
  },
  {
    slug: "keeping-metatrader-running",
    title: "Keeping MetaTrader 5 running reliably on a VPS",
    excerpt: "An automated system only works while the platform is running. A few simple checks help keep it online.",
    date: "2026-12-01",
    minutes: 3,
    tag: "Setup",
    body: [
      { p: "Automated trading depends on MetaTrader 5 staying open and connected. If the computer sleeps, updates, or loses internet, the EA stops placing orders. A VPS (a rented remote computer that runs all day) is a common way to avoid this." },
      { h: "Checklist", ul: ["Turn on Algo Trading in MetaTrader 5 and confirm the EA smiley face is active.", "Disable automatic sleep and automatic restarts for the computer or VPS.", "Keep a stable internet connection, ideally one that is always on.", "Check the Experts and Journal tabs for errors each day."] },
      { h: "Check the logs", p: "The Experts tab shows messages from your EA. If you see repeated errors, such as rejected orders or connection problems, look up the message before you assume the system is working." },
      { p: "General setup guidance only. Follow your broker's and VPS provider's instructions for your own setup." },
    ],
  },
];

export const posts: Post[] = [...basePosts, ...morePosts];

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
export const sortedPosts = () => [...posts].sort((a, b) => (a.date < b.date ? 1 : -1));
