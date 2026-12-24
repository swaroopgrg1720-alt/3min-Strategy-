import type { Metadata } from "next";
import { LegalPage, Placeholder } from "@/components/ui/LegalPage";
import { DraftBanner } from "@/components/veyra/Draft";
import { legal } from "@/lib/config/legal";

export const metadata: Metadata = { title: "Terms of Service", alternates: { canonical: "/terms" }, description: "Draft terms of service for VEYRA FUNDING." };

export default function Page() {
  return (
    <LegalPage title="Terms of Service">
      <DraftBanner />
      <h2>1. The service</h2>
      <p>VEYRA FUNDING offers trading evaluations on simulated accounts. No order placed in a challenge or funded-stage account is sent to a live market, and no customer deposit is traded.</p>
      <h2>2. Accounts</h2>
      <p>You must give a working email address, keep your sign-in details private and use one account for yourself only.</p>
      <h2>3. Challenges</h2>
      <p>Each challenge is governed by the rules published for it at the time of purchase. Breaking a rule can end the challenge. Purchases are not open yet.</p>
      <h2>4. Payouts</h2>
      <p>Payouts are not guaranteed. Payout conditions, methods and identity checks will be set out here before any challenge is sold.</p>
      <h2>5. Prohibited conduct</h2>
      <p>Exploiting pricing or platform errors, sharing accounts, and attempting to change balances or results are not allowed.</p>
      <h2>6. No advice</h2>
      <p>Nothing on this site is financial, investment or trading advice.</p>
      <h2>Contact</h2>
      <p><Placeholder>{legal.businessName}</Placeholder>, <Placeholder>{legal.businessAddress}</Placeholder>, <Placeholder>{legal.email}</Placeholder>. Effective date: <Placeholder>{legal.effectiveDate}</Placeholder>.</p>
    </LegalPage>
  );
}
