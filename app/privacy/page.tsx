import type { Metadata } from "next";
import { LegalPage, Placeholder } from "@/components/ui/LegalPage";
import { DraftBanner } from "@/components/veyra/Draft";
import { legal } from "@/lib/config/legal";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" }, description: "Draft privacy policy for VEYRA FUNDING." };

export default function Page() {
  return (
    <LegalPage title="Privacy Policy">
      <DraftBanner />
      <h2>What we collect</h2>
      <p>Your email, account details, messages you send us, order details, and technical data such as device and usage information.</p>
      <h2>How we use it</h2>
      <p>To run your account, confirm your email, answer support messages, process payments and keep the service secure.</p>
      <h2>Payments</h2>
      <p>Payments are processed by a payment provider. Blockchain transactions are public by nature. We never ask for your private keys.</p>
      <h2>Cookies</h2>
      <p>Essential cookies are always used. Analytics and marketing cookies are used only if you agree in the cookie banner.</p>
      <h2>Your choices</h2>
      <p>Depending on where you live, you may have rights to access, correct or delete your data. Contact us to ask.</p>
      <h2>Contact</h2>
      <p><Placeholder>{legal.businessName}</Placeholder>, <Placeholder>{legal.businessAddress}</Placeholder>, <Placeholder>{legal.email}</Placeholder>. Effective date: <Placeholder>{legal.effectiveDate}</Placeholder>.</p>
    </LegalPage>
  );
}
