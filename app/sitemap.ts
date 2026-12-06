import type { MetadataRoute } from "next";
import { site } from "@/lib/config/site";

const routes = ["", "/compare", "/ea/faq", "/help", "/indicator", "/indicator/faq", "/indicator/setup", "/blog", "/blog/what-a-stop-loss-does", "/blog/why-test-on-demo-first", "/blog/spread-commission-slippage", "/blog/higher-timeframe-context", "/blog/keeping-metatrader-running", "/features", "/how-it-works", "/performance", "/pricing", "/documentation", "/contact", "/checkout", "/changelog", "/terms", "/privacy", "/refund-policy", "/risk-disclosure"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((r) => ({ url: `${site.url}${r}`, lastModified: new Date(), changeFrequency: "weekly", priority: r === "" ? 1 : 0.7 }));
}
