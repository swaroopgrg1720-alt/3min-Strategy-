import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Instrument_Sans, Sora } from "next/font/google";
import { site } from "@/lib/config/site";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileBuyBar } from "@/components/layout/MobileBuyBar";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { ScrollReveal } from "@/components/layout/ScrollReveal";

const display = Sora({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: "%s | VEYRA FUNDING" },
  description: site.description,
  keywords: site.keywords,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title: site.title,
    description: site.description,
    images: [{ url: "/logo.png", width: 512, height: 512, alt: "VEYRA FUNDING" }],
  },
  twitter: { card: "summary", title: site.title, description: site.description, images: ["/logo.png"] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#050B1A", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", name: site.name, url: site.url, logo: `${site.url}/logo.png`, slogan: site.tagline },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="font-sans">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <SiteChrome header={<Navbar />} footer={<Footer />}>{children}</SiteChrome>
        <ScrollReveal />
        <MobileBuyBar />
        <ChatWidget />
        <CookieConsent />
      </body>
    </html>
  );
}
