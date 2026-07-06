"use client";

import { useState } from "react";
import { Mail, Phone, MessageCircle, ChevronDown } from "lucide-react";
import LegalLayout from "@/components/legal/LegalLayout";

const FAQS = [
  {
    q: "How do I get my wallet's account number?",
    a: "Complete identity verification (BVN or NIN) from your dashboard. This is checked instantly — as soon as it's verified, your dedicated account number appears on your Wallet page.",
  },
  {
    q: "Why can't I fund my wallet or make a purchase yet?",
    a: "Funding, withdrawals, and airtime/data/bill purchases require identity verification first. Browsing your dashboard doesn't — only money-moving actions are locked until KYC is complete.",
  },
  {
    q: "How long do withdrawals take?",
    a: "Withdrawals to your bank account typically reflect within 5 minutes. A small processing fee may apply for instant transfers.",
  },
  {
    q: "My BVN/NIN verification failed — what do I do?",
    a: "Double-check that the name and date of birth you entered match your BVN/NIN exactly, then try again. If it keeps failing, contact support below with the reason shown on screen.",
  },
  {
    q: "How does the referral bonus work?",
    a: "Share your referral code or link from the Referral page. You earn ₦500 the moment the person you referred completes their first successful transaction.",
  },
  {
    q: "How do I become a merchant?",
    a: "Apply from your dashboard or profile page. Once approved, you can generate payment links to collect money from customers and access merchant-only pricing.",
  },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-black/5 rounded-2xl overflow-hidden bg-white">
      <button onClick={() => setOpen(v => !v)} className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left">
        <span className="text-sm font-bold text-[#0A1428]">{q}</span>
        <ChevronDown size={16} className={`text-[#0A1428]/40 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <p className="px-5 pb-4 text-sm text-[#0A1428]/60 leading-relaxed">{a}</p>}
    </div>
  );
}

export default function SupportPage() {
  return (
    <LegalLayout title="Support">
      <section>
        <h2 className="text-lg font-bold text-[#0A1428] mb-4">Get in touch</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <a href="mailto:[ADD YOUR SUPPORT EMAIL]" className="bg-white border border-black/5 rounded-2xl p-5 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-[#E8F5EE] flex items-center justify-center mb-3">
              <Mail size={18} className="text-[#008751]" />
            </div>
            <p className="text-sm font-bold text-[#0A1428]">Email</p>
            <p className="text-xs text-[#0A1428]/50 mt-1">[ADD YOUR SUPPORT EMAIL]</p>
          </a>
          <a href="tel:[ADD YOUR SUPPORT PHONE]" className="bg-white border border-black/5 rounded-2xl p-5 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-[#FFF1E0] flex items-center justify-center mb-3">
              <Phone size={18} className="text-[#FF9F1C]" />
            </div>
            <p className="text-sm font-bold text-[#0A1428]">Phone / WhatsApp</p>
            <p className="text-xs text-[#0A1428]/50 mt-1">[ADD YOUR SUPPORT PHONE NUMBER]</p>
          </a>
          <div className="bg-white border border-black/5 rounded-2xl p-5">
            <div className="w-10 h-10 rounded-xl bg-black/5 flex items-center justify-center mb-3">
              <MessageCircle size={18} className="text-[#0A1428]/60" />
            </div>
            <p className="text-sm font-bold text-[#0A1428]">Hours</p>
            <p className="text-xs text-[#0A1428]/50 mt-1">[ADD YOUR SUPPORT HOURS, e.g. Mon–Sat, 8am–8pm WAT]</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-[#0A1428] mb-4">Frequently asked questions</h2>
        <div className="space-y-3">
          {FAQS.map((f) => <FaqItem key={f.q} {...f} />)}
        </div>
      </section>
    </LegalLayout>
  );
}
