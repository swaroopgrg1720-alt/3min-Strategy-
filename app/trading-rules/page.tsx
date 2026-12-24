import type { Metadata } from "next";
import { DraftNote, Programs } from "@/components/veyra/Programs";
import { RuleTopics } from "@/components/veyra/sections";
import { PageHeader, SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = { title: "Trading Rules", alternates: { canonical: "/trading-rules" }, description: "What the VEYRA FUNDING challenge rules measure." };

export default function Page() {
  return (
    <>
      <PageHeader title="Trading Rules" text="What is measured in every challenge." />
      <section className="section">
        <div className="container-x">
          <DraftNote />
          <RuleTopics />
        </div>
      </section>
      <section className="section pt-0">
        <div className="container-x">
          <SectionHeading title="Rules by programme" />
          <Programs full />
        </div>
      </section>
    </>
  );
}
