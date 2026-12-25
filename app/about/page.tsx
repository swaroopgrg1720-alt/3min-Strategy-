import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/SectionHeading";
import { Reasons } from "@/components/veyra/sections";

export const metadata: Metadata = { title: "About Us", alternates: { canonical: "/about" }, description: "About VEYRA FUNDING." };

export default function Page() {
  return (
    <>
      <PageHeader title="About VEYRA FUNDING" text="A proprietary trading firm built around simulated forex evaluations." />
      <section className="section">
        <div className="container-x">
          <p className="max-w-2xl text-lg text-muted">We set clear rules, keep prices and rules in one place and keep the simulated nature of the accounts in plain view. To ask about the company, <Link href="/contact" className="text-accent underline">contact us</Link>.</p>
          <Reasons />
        </div>
      </section>
    </>
  );
}
