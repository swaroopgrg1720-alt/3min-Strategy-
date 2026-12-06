import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/SectionHeading";
import { FAQ, faqs } from "@/components/sections/FAQ";

export const metadata: Metadata = { title: "EA FAQ", alternates: { canonical: "/ea/faq" }, description: "Questions about the 3MIN SCALP MetaTrader 5 Expert Advisor: platform, setup, access and payments." };

const ld = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.plain } })),
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHeader eyebrow="MT5 Expert Advisor" title="EA FAQ" text="Answers about the MetaTrader 5 Expert Advisor." />
      <section className="section pt-0">
        <div className="container-x max-w-3xl">
          <FAQ />
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/pricing" className="btn btn-primary">View pricing</Link>
            <Link href="/documentation" className="btn btn-ghost">Documentation</Link>
            <Link href="/contact" className="btn btn-ghost">Contact support</Link>
          </div>
        </div>
      </section>
    </>
  );
}
