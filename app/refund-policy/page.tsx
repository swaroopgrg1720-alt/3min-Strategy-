import type { Metadata } from "next";
import { LegalPage, Placeholder } from "@/components/ui/LegalPage";
import { DraftBanner } from "@/components/veyra/Draft";
import { legal } from "@/lib/config/legal";

export const metadata: Metadata = { title: "Refund Policy", alternates: { canonical: "/refund-policy" }, description: "Draft refund policy for VEYRA FUNDING." };

export default function Page() {
  return (
    <LegalPage title="Refund Policy">
      <DraftBanner />
      <p>No challenges are on sale yet. The refund terms, including any cooling-off rights that apply where you live, will be published here before purchases open.</p>
      <h2>Contact</h2>
      <p><Placeholder>{legal.businessName}</Placeholder>, <Placeholder>{legal.businessAddress}</Placeholder>, <Placeholder>{legal.email}</Placeholder>. Effective date: <Placeholder>{legal.effectiveDate}</Placeholder>.</p>
    </LegalPage>
  );
}
