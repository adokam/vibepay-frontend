"use client";

import LegalLayout from "@/components/legal/LegalLayout";
import { AlertTriangle } from "lucide-react";

function Section({ title, children }) {
  return (
    <section>
      <h2 className="text-lg font-bold text-[#0A1428] mb-3">{title}</h2>
      <div className="text-sm text-[#0A1428]/70 leading-relaxed space-y-3">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <LegalLayout title="Terms of Service" updated="[ADD LAUNCH DATE]">
      <div className="flex items-start gap-3 bg-[#FFF1E0] border border-[#FF9F1C]/20 rounded-2xl p-4 mb-2">
        <AlertTriangle size={18} className="text-[#FF9F1C] shrink-0 mt-0.5" />
        <p className="text-sm text-[#0A1428]/70">
          <strong>Before you launch:</strong> this is a starting template covering the sections a Nigerian
          fintech app typically needs. Have a lawyer review and adapt it to your specific registration,
          licensing status, and CBN/NDPC obligations before this goes live with real money.
        </p>
      </div>

      <Section title="1. Who this agreement is with">
        <p>
          These Terms of Service ("Terms") govern your access to and use of VibePay (the "Service"),
          operated by <strong>[ADD YOUR REGISTERED BUSINESS NAME]</strong> ("VibePay", "we", "us"). By
          creating an account, you agree to these Terms. If you don't agree, please don't use the Service.
        </p>
      </Section>

      <Section title="2. Eligibility">
        <p>
          You must be at least 18 years old and legally capable of entering into a binding contract under
          Nigerian law to use VibePay. You must provide accurate information during signup and identity
          verification, and keep it up to date.
        </p>
      </Section>

      <Section title="3. Your account & identity verification">
        <p>
          To fund your wallet or move money, you must complete identity verification (KYC) by providing your
          BVN or NIN. This is verified automatically through our licensed payment partner as part of creating
          your dedicated virtual account — we don't manually review or store your full BVN/NIN ourselves.
        </p>
        <p>
          You're responsible for keeping your password and transaction PIN confidential. Notify us immediately
          if you suspect unauthorized access to your account.
        </p>
      </Section>

      <Section title="4. Wallet, funding & virtual accounts">
        <p>
          Your VibePay wallet holds a balance in Nigerian Naira (₦). Funding is done via a dedicated virtual
          account issued through our licensed payment partner. VibePay is not a bank; your wallet balance
          is not a bank deposit and is not covered by NDIC insurance unless otherwise stated.
        </p>
      </Section>

      <Section title="5. Airtime, data, bills & merchant services">
        <p>
          Purchases of airtime, data, and bill payments are fulfilled through third-party service providers.
          While we aim for instant delivery, delivery times are not guaranteed and depend on the relevant
          network or biller. If a purchase fails after your wallet has been debited, the amount is refunded
          to your wallet automatically.
        </p>
        <p>
          Merchants who are approved to resell VibePay services do so under separate merchant terms
          referenced during the application process, in addition to these Terms.
        </p>
      </Section>

      <Section title="6. Fees">
        <p>
          Some transactions (e.g. withdrawals, instant transfers) may carry a fee, which will be disclosed
          before you confirm the transaction. We may change our fee structure with reasonable notice.
        </p>
      </Section>

      <Section title="7. Prohibited use">
        <p>You agree not to use VibePay for:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Any unlawful purpose, including money laundering or terrorism financing.</li>
          <li>Fraud, impersonation, or providing false identity information.</li>
          <li>Attempting to interfere with or reverse-engineer the Service.</li>
        </ul>
        <p>We may suspend or terminate accounts that violate these Terms, applicable law, or our risk policies.</p>
      </Section>

      <Section title="8. Limitation of liability">
        <p>
          To the fullest extent permitted by law, VibePay is not liable for indirect, incidental, or
          consequential damages arising from your use of the Service, including delays or failures caused
          by third-party providers (payment processors, network operators, billers) outside our control.
        </p>
      </Section>

      <Section title="9. Changes to these Terms">
        <p>
          We may update these Terms from time to time. We'll notify you of material changes via the app
          or by email. Continued use of VibePay after changes take effect means you accept the updated Terms.
        </p>
      </Section>

      <Section title="10. Governing law">
        <p>These Terms are governed by the laws of the Federal Republic of Nigeria.</p>
      </Section>

      <Section title="11. Contact">
        <p>
          Questions about these Terms? Reach us at <strong>[ADD YOUR SUPPORT EMAIL]</strong> or visit our{" "}
          <a href="/support" className="text-[#008751] font-semibold hover:underline">Support page</a>.
        </p>
      </Section>
    </LegalLayout>
  );
}
