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

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy" updated="[ADD LAUNCH DATE]">
      <div className="flex items-start gap-3 bg-[#FFF1E0] border border-[#FF9F1C]/20 rounded-2xl p-4 mb-2">
        <AlertTriangle size={18} className="text-[#FF9F1C] shrink-0 mt-0.5" />
        <p className="text-sm text-[#0A1428]/70">
          <strong>Before you launch:</strong> have a lawyer confirm this matches your actual data practices
          and satisfies Nigeria Data Protection Act (NDPA) registration/notification requirements before going live.
        </p>
      </div>

      <Section title="1. What we collect">
        <p>When you use VibePay, we collect:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong>Account information:</strong> full name, email address, phone number, password (stored encrypted, never in plain text).</li>
          <li><strong>Identity verification:</strong> your BVN or NIN and date of birth, sent directly to our licensed payment partner for verification. We only ever store the last 4 digits ourselves — never the full number.</li>
          <li><strong>Transaction data:</strong> wallet activity, airtime/data/bill purchases, transfers, and merchant sales.</li>
          <li><strong>Device & usage data:</strong> basic technical information (device type, app version) to keep the Service working and secure.</li>
        </ul>
      </Section>

      <Section title="2. How we use it">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>To create and secure your account, and verify your identity as required by law.</li>
          <li>To process transactions you request (funding, withdrawals, airtime/data/bill purchases).</li>
          <li>To send you transaction alerts and service notifications.</li>
          <li>To detect and prevent fraud.</li>
          <li>To comply with legal and regulatory obligations.</li>
        </ul>
      </Section>

      <Section title="3. Who we share it with">
        <p>We share the minimum necessary data with:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong>Monnify</strong> — for identity verification, virtual account creation, and payouts.</li>
          <li><strong>Termii</strong> — to deliver SMS verification codes.</li>
          <li>Our airtime/data/bill payment provider — to fulfil purchases you make.</li>
          <li>Regulators or law enforcement, where legally required.</li>
        </ul>
        <p>We do not sell your personal data to advertisers or third parties.</p>
      </Section>

      <Section title="4. How we protect it">
        <p>
          Passwords are hashed and never stored in plain text. Full BVN/NIN numbers are never persisted in
          our database — only the last 4 digits, for your reference. All money-moving actions require your
          separate transaction PIN in addition to your login session.
        </p>
      </Section>

      <Section title="5. Your rights">
        <p>
          You can request a copy of the personal data we hold about you, ask us to correct inaccurate
          information, or request account deletion (subject to our obligation to retain transaction records
          for regulatory purposes for a minimum period after account closure). Contact us using the details below.
        </p>
      </Section>

      <Section title="6. Data retention">
        <p>
          We retain account and transaction data for as long as your account is active, and for a period
          afterward as required by Nigerian financial recordkeeping regulations.
        </p>
      </Section>

      <Section title="7. Changes to this policy">
        <p>We'll notify you of material changes to this Privacy Policy via the app or by email.</p>
      </Section>

      <Section title="8. Contact">
        <p>
          Questions about your data? Reach us at <strong>[ADD YOUR SUPPORT EMAIL]</strong> or visit our{" "}
          <a href="/support" className="text-[#008751] font-semibold hover:underline">Support page</a>.
        </p>
      </Section>
    </LegalLayout>
  );
}
