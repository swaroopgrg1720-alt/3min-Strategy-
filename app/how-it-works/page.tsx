import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/SectionHeading";
import { StartCta, Steps } from "@/components/veyra/sections";

export const metadata: Metadata = { title: "How It Works", alternates: { canonical: "/how-it-works" }, description: "How a VEYRA FUNDING evaluation works, from sign-up to payout request." };

export default function Page() {
  return (
    <>
      <PageHeader title="How It Works" text="From your account to a payout request." />
      <section className="section">
        <div className="container-x">
          <Steps />
          <div className="mt-10 max-w-2xl space-y-3 text-muted">
            <p>Rules are checked on our server. If an account crosses a drawdown limit, the challenge is marked as failed.</p>
            <p>A payout request is reviewed before anything is paid. It can be approved or rejected with a recorded reason.</p>
          </div>
        </div>
      </section>
      <StartCta />
    </>
  );
}
