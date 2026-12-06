import type { Metadata } from "next";
import { HelpClientBridge } from "@/components/help/HelpClientBridge";
import { PageHeader } from "@/components/ui/SectionHeading";
import { CTA } from "@/components/sections/CTA";

export const metadata: Metadata = {
  title: "Help centre",
  alternates: { canonical: "/help" },
  description: "Setup guides and answers for the 3MIN SCALP EA and TradingView indicator: installation, payments, licences and your account.",
};

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Help centre" title="How can we help?" text="Setup guides and answers. Still stuck? Ask our team from any article." />
      <section className="section pt-0">
        <div className="container-x max-w-3xl">
          <HelpClientBridge />
        </div>
      </section>
      <CTA />
    </>
  );
}

