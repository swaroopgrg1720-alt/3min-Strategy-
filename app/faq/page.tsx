import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/SectionHeading";
import { Faqs, StartCta } from "@/components/veyra/sections";

export const metadata: Metadata = { title: "FAQ", alternates: { canonical: "/faq" }, description: "Questions about VEYRA FUNDING simulated trading challenges." };

export default function Page() {
  return (
    <>
      <PageHeader title="Frequently asked questions" />
      <section className="section"><div className="container-x"><Faqs /></div></section>
      <StartCta />
    </>
  );
}
