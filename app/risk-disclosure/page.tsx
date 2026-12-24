import type { Metadata } from "next";
import { LegalPage, Placeholder } from "@/components/ui/LegalPage";
import { DraftBanner } from "@/components/veyra/Draft";
import { legal } from "@/lib/config/legal";

export const metadata: Metadata = { title: "Risk Disclosure", alternates: { canonical: "/risk-disclosure" }, description: "Draft risk disclosure for VEYRA FUNDING." };

export default function Page() {
  return (
    <LegalPage title="Risk Disclosure">
      <DraftBanner />
      <h2>Simulated accounts</h2>
      <p>All challenge and funded-stage accounts are simulated. Simulated results differ from live trading, including in prices, fills and costs.</p>
      <h2>You can lose the fee</h2>
      <p>If an account does not meet the rules, the challenge ends and the fee you paid may not be returned.</p>
      <h2>No guarantee</h2>
      <p>We do not guarantee that you will pass, receive a payout or make money. Past results do not predict future results.</p>
      <h2>Trading risk</h2>
      <p>Leveraged forex trading is high risk. Do not treat a simulated result as proof that you would succeed with your own money.</p>
      <h2>Contact</h2>
      <p><Placeholder>{legal.businessName}</Placeholder>, <Placeholder>{legal.businessAddress}</Placeholder>, <Placeholder>{legal.email}</Placeholder>. Effective date: <Placeholder>{legal.effectiveDate}</Placeholder>.</p>
    </LegalPage>
  );
}
