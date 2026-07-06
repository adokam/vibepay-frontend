"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Store, User, MapPin, Briefcase, CreditCard, CheckCircle, AlertCircle } from "lucide-react";
import Logo from "@/components/layout/Logo";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";
import { useAuth } from "@/lib/auth";
import { useAuthedApi } from "@/lib/useAuthedApi";

const BUSINESS_TYPES = [
  { id: "shop", label: "Shop owner", desc: "Physical retail store" },
  { id: "pos", label: "POS agent", desc: "Offer POS & cash services" },
  { id: "freelancer", label: "Freelancer", desc: "Independent service provider" },
  { id: "online", label: "Online seller", desc: "Social media or e-commerce" },
  { id: "other", label: "Other", desc: "Something else" },
];

const USE_CASES = [
  { id: "airtime_data", label: "Sell airtime & data to customers" },
  { id: "bills", label: "Help customers pay bills" },
  { id: "payment_links", label: "Collect payments via link or QR" },
  { id: "all", label: "All of the above" },
];

const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
  "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
  "FCT (Abuja)", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina",
  "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo",
  "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
];

const BANKS = [
  "Access Bank", "Citibank", "Ecobank", "Fidelity Bank", "First Bank",
  "First City Monument Bank (FCMB)", "Guaranty Trust Bank (GTBank)", "Heritage Bank",
  "Keystone Bank", "Polaris Bank", "Providus Bank", "Stanbic IBTC Bank",
  "Standard Chartered Bank", "Sterling Bank", "Union Bank", "United Bank for Africa (UBA)",
  "Unity Bank", "Wema Bank", "Zenith Bank", "Opay", "Kuda Bank", "Moniepoint",
];

const STEP_LABELS = ["Business info", "How you'll use it", "Bank details", "Review & submit"];

function StepBar({ current }) {
  return (
    <div className="flex items-center gap-2 mb-8">
      {STEP_LABELS.map((label, i) => (
        <div key={label} className="flex items-center gap-2 flex-1">
          <div className="flex flex-col items-center gap-1.5 flex-1">
            <div className={`h-1.5 rounded-full w-full transition-all duration-300 ${
              i < current ? "bg-[#008751]" : i === current ? "bg-[#FF9F1C]" : "bg-black/10"
            }`} />
            <span className={`text-[10px] font-semibold hidden sm:block ${
              i === current ? "text-[#FF9F1C]" : i < current ? "text-[#008751]" : "text-[#0A1428]/30"
            }`}>{label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Step1({ data, setData }) {
  return (
    <div className="space-y-5">
      <Input
        label="Business name"
        icon={Store}
        placeholder="e.g. Tunde's Mobile Store"
        value={data.businessName}
        onChange={(e) => setData({ ...data, businessName: e.target.value })}
        helperText="This name will appear on your payment links"
      />

      <div>
        <p className="text-sm font-semibold text-[#0A1428]/80 mb-3">Business type</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {BUSINESS_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setData({ ...data, businessType: t.id })}
              className={`flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                data.businessType === t.id
                  ? "border-[#008751] bg-[#E8F5EE]"
                  : "border-black/10 bg-white hover:border-[#008751]/30"
              }`}
            >
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                data.businessType === t.id ? "border-[#008751]" : "border-black/20"
              }`}>
                {data.businessType === t.id && (
                  <div className="w-2 h-2 rounded-full bg-[#008751]" />
                )}
              </div>
              <div>
                <p className="text-sm font-bold text-[#0A1428]">{t.label}</p>
                <p className="text-xs text-[#0A1428]/45 mt-0.5">{t.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#0A1428]/80 mb-2">State of operation</label>
        <select
          value={data.state}
          onChange={(e) => setData({ ...data, state: e.target.value })}
          className="w-full px-4 py-3.5 rounded-xl border border-black/10 bg-white text-[#0A1428] focus:outline-none focus:ring-2 focus:ring-[#FF9F1C] text-sm"
        >
          <option value="">Select your state</option>
          {NIGERIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <Input
        label="Business address"
        icon={MapPin}
        placeholder="e.g. 14 Allen Avenue, Ikeja"
        value={data.address}
        onChange={(e) => setData({ ...data, address: e.target.value })}
        required
      />
    </div>
  );
}

function Step2({ data, setData }) {
  function toggle(id) {
    const current = data.useCases || [];
    const updated = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    setData({ ...data, useCases: updated });
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold text-[#0A1428]/80 mb-1">How do you plan to use VibePay Merchant?</p>
        <p className="text-xs text-[#0A1428]/45 mb-4">Select all that apply.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {USE_CASES.map((u) => {
            const checked = (data.useCases || []).includes(u.id);
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => toggle(u.id)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                  checked ? "border-[#008751] bg-[#E8F5EE]" : "border-black/10 bg-white hover:border-[#008751]/30"
                }`}
              >
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 ${
                  checked ? "border-[#008751] bg-[#008751]" : "border-black/20"
                }`}>
                  {checked && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                      <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span className="text-sm font-semibold text-[#0A1428]">{u.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#0A1428]/80 mb-2">Estimated daily transactions</label>
        <select
          value={data.volume}
          onChange={(e) => setData({ ...data, volume: e.target.value })}
          className="w-full px-4 py-3.5 rounded-xl border border-black/10 bg-white text-[#0A1428] focus:outline-none focus:ring-2 focus:ring-[#FF9F1C] text-sm"
        >
          <option value="">Select a range</option>
          <option>1 – 10 transactions</option>
          <option>11 – 50 transactions</option>
          <option>51 – 100 transactions</option>
          <option>100+ transactions</option>
        </select>
      </div>
    </div>
  );
}

function Step3({ data, setData }) {
  return (
    <div className="space-y-5">
      <Card variant="flat" padding="p-4" className="border border-[#FF9F1C]/30">
        <p className="text-sm text-[#0A1428]/70">
          Your bank details are used to process merchant withdrawals once your account is approved.
          This information is kept secure and is never shared.
        </p>
      </Card>

      <div>
        <label className="block text-sm font-semibold text-[#0A1428]/80 mb-2">Bank</label>
        <select
          value={data.bank}
          onChange={(e) => setData({ ...data, bank: e.target.value })}
          className="w-full px-4 py-3.5 rounded-xl border border-black/10 bg-white text-[#0A1428] focus:outline-none focus:ring-2 focus:ring-[#FF9F1C] text-sm"
        >
          <option value="">Select your bank</option>
          {BANKS.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>

      <Input
        label="Account number"
        icon={CreditCard}
        type="text"
        inputMode="numeric"
        maxLength={10}
        placeholder="10-digit account number"
        value={data.accountNumber}
        onChange={(e) => setData({ ...data, accountNumber: e.target.value })}
      />

      <Input
        label="Account name"
        icon={User}
        placeholder="As it appears on your bank statement"
        value={data.accountName}
        onChange={(e) => setData({ ...data, accountName: e.target.value })}
        helperText="This should match your bank records exactly"
      />
    </div>
  );
}

function Step4({ data, confirmed, setConfirmed }) {
  const useCase = (data.useCases || [])
    .map((id) => USE_CASES.find((u) => u.id === id)?.label)
    .filter(Boolean);

  const rows = [
    { label: "Business name", value: data.businessName },
    { label: "Business type", value: BUSINESS_TYPES.find((t) => t.id === data.businessType)?.label },
    { label: "State", value: data.state },
    { label: "Address", value: data.address },
    { label: "Intended use", value: useCase.join(", ") || "Not selected" },
    { label: "Est. daily volume", value: data.volume || "Not selected" },
    { label: "Bank", value: data.bank },
    { label: "Account number", value: data.accountNumber },
    { label: "Account name", value: data.accountName },
  ];

  return (
    <div className="space-y-5">
      <Card variant="flat" padding="p-0" className="overflow-hidden divide-y divide-black/5">
        {rows.map((r) => (
          <div key={r.label} className="flex items-start justify-between px-4 py-3.5 gap-4">
            <span className="text-sm text-[#0A1428]/50 shrink-0">{r.label}</span>
            <span className="text-sm font-semibold text-[#0A1428] text-right">{r.value || "—"}</span>
          </div>
        ))}
      </Card>

      <label className="flex items-start gap-3 text-sm text-[#0A1428]/65 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="w-4 h-4 rounded border-black/20 accent-[#008751] mt-0.5 shrink-0"
        />
        <span>
          I confirm that the information above is accurate. I agree to VibePay's{" "}
          <a href="/terms/merchant" className="text-[#008751] font-semibold hover:underline">Merchant Terms</a>{" "}
          and understand that my application may be rejected if information is found to be false.
        </span>
      </label>
    </div>
  );
}

function SuccessScreen() {
  return (
    <div className="text-center py-4 space-y-5">
      <div className="w-16 h-16 rounded-full bg-[#E8F5EE] flex items-center justify-center mx-auto">
        <CheckCircle size={32} className="text-[#008751]" />
      </div>
      <div>
        <h3 className="text-xl font-extrabold text-[#0A1428]">Application submitted</h3>
        <p className="text-[#0A1428]/55 text-sm mt-2 max-w-xs mx-auto">
          We'll review your application within 1–2 business days. You'll get an SMS and email once it's approved.
        </p>
      </div>
      <Card variant="flat" padding="p-4" className="text-left border border-[#008751]/20">
        <p className="text-xs font-semibold text-[#008751] uppercase tracking-wide mb-2">What happens next</p>
        <ul className="space-y-2 text-sm text-[#0A1428]/65">
          <li className="flex items-start gap-2"><span className="text-[#008751] font-bold mt-0.5">1.</span> Our team reviews your details.</li>
          <li className="flex items-start gap-2"><span className="text-[#008751] font-bold mt-0.5">2.</span> You get notified by SMS and email.</li>
          <li className="flex items-start gap-2"><span className="text-[#008751] font-bold mt-0.5">3.</span> Your dashboard upgrades to merchant mode.</li>
        </ul>
      </Card>
      <a href="/dashboard">
        <Button variant="primary" fullWidth>Back to dashboard</Button>
      </a>
    </div>
  );
}

export default function MerchantApplyPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();
  const api = useAuthedApi();

  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState({
    businessName: "", businessType: "", state: "", address: "",
    useCases: [], volume: "", bank: "", accountNumber: "", accountName: "",
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.replace("/login");
  }, [authLoading, isAuthenticated, router]);

  function canProceed() {
    if (step === 0) return data.businessName && data.businessType && data.state && data.address;
    if (step === 1) return (data.useCases || []).length > 0 && data.volume;
    if (step === 2) return data.bank && data.accountNumber && data.accountName;
    return true;
  }

  async function handleSubmit() {
    setError("");
    setSubmitting(true);
    try {
      await api.post("/merchant/apply", {
        businessName: data.businessName,
        businessType: data.businessType,
        state: data.state,
        address: data.address,
        useCases: data.useCases,
        estDailyVolume: data.volume,
        bankName: data.bank,
        accountNumber: data.accountNumber,
        accountName: data.accountName,
      });
      setSubmitted(true);
    } catch (err) {
      // useAuthedApi already opened the KYC modal if that's the cause — but
      // this standalone page (outside the authenticated shell) doesn't
      // render that modal, so give a direct way back instead of a dead end.
      if (err.details?.code === "KYC_REQUIRED") {
        setError("Complete identity verification first — head back to your dashboard to do that, then come back here.");
      } else {
        setError(err.message || "Could not submit your application");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || !isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans antialiased">
      <header className="bg-white border-b border-black/5 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-5 h-16 flex items-center gap-4">
          {!submitted && step > 0 && (
            <button onClick={() => setStep(s => s - 1)} className="text-[#0A1428]/50 hover:text-[#0A1428]" aria-label="Back">
              <ArrowLeft size={20} />
            </button>
          )}
          {!submitted && step === 0 && (
            <a href="/dashboard" className="text-[#0A1428]/50 hover:text-[#0A1428]" aria-label="Back to dashboard">
              <ArrowLeft size={20} />
            </a>
          )}
          <div>
            <h1 className="font-bold text-lg text-[#0A1428]">Become a merchant</h1>
            {!submitted && (
              <p className="text-xs text-[#0A1428]/45">Step {step + 1} of {STEP_LABELS.length}</p>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 pt-6 pb-20 md:pt-10 md:pb-24">
        {submitted ? (
          <SuccessScreen />
        ) : (
          <>
            <StepBar current={step} />

            <Card padding="p-6">
              <h2 className="font-bold text-[#0A1428] mb-5">{STEP_LABELS[step]}</h2>

              {step === 0 && <Step1 data={data} setData={setData} />}
              {step === 1 && <Step2 data={data} setData={setData} />}
              {step === 2 && <Step3 data={data} setData={setData} />}
              {step === 3 && <Step4 data={data} confirmed={confirmed} setConfirmed={setConfirmed} />}

              {error && (
                <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3 mt-5">
                  <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-500">{error}</p>
                </div>
              )}

              <div className="mt-7 flex gap-3">
                {step > 0 && (
                  <Button variant="outline" fullWidth onClick={() => setStep(s => s - 1)}>Back</Button>
                )}
                {step < STEP_LABELS.length - 1 ? (
                  <Button variant="primary" fullWidth icon={ArrowRight} disabled={!canProceed()}
                    onClick={() => setStep(s => s + 1)}>
                    Continue
                  </Button>
                ) : (
                  <Button variant="accent" fullWidth icon={ArrowRight} disabled={!confirmed || submitting} onClick={handleSubmit}>
                    {submitting ? "Submitting…" : "Submit application"}
                  </Button>
                )}
              </div>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}
