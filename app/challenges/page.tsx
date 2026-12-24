import type { Metadata } from "next";
import { Programs } from "@/components/veyra/Programs";
import { PageHeader } from "@/components/ui/SectionHeading";

export const metadata: Metadata = { title: "Challenges", alternates: { canonical: "/challenges" }, description: "The VEYRA FUNDING 1-Step and 2-Step simulated trading challenges." };

export default function Page() {
  return (
    <>
      <PageHeader title="Challenges" text="Simulated trading evaluations. Pass under the published rules to reach the funded stage." />
      <section className="section"><div className="container-x"><Programs full /></div></section>
    </>
  );
}
