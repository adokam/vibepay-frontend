"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ArrowLeft, User, Mail, Lock, Phone, Gift, AlertCircle } from "lucide-react";
import Logo from "@/components/layout/Logo";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useAuth } from "@/lib/auth";

const TOTAL_STEPS = 3;

function StepIndicator({ current }) {
  return (
    <div className="flex items-center gap-2 justify-center mb-8">
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <div key={i} className="flex items-center gap-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${
              i < current
                ? "bg-[#008751] w-6"
                : i === current
                ? "bg-[#FF9F1C] w-8"
                : "bg-black/10 w-6"
            }`}
          />
        </div>
      ))}
    </div>
  );
}

function Step1({ onNext }) {
  const { signup } = useAuth();
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const data = new FormData(e.target);
    const errs = {};
    if (!data.get("fullname")) errs.fullname = "Enter your full name";
    if (!data.get("email")) errs.email = "Enter your email address";
    if (!data.get("phone")) errs.phone = "Enter your phone number";
    if (!data.get("password")) errs.password = "Choose a password";
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      await signup({
        fullName: data.get("fullname"),
        email: data.get("email"),
        phone: data.get("phone"),
        password: data.get("password"),
        referralCode: data.get("referral") || undefined,
      });
      onNext(data.get("phone"));
    } catch (err) {
      setErrors({ form: err.message || "Something went wrong. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        name="fullname"
        label="Full name"
        icon={User}
        placeholder="Tunde Adeyemi"
        error={errors.fullname}
      />
      <Input
        name="email"
        type="email"
        label="Email address"
        icon={Mail}
        placeholder="you@example.com"
        error={errors.email}
      />
      <Input
        name="phone"
        type="tel"
        label="Phone number"
        icon={Phone}
        placeholder="08012345678"
        error={errors.phone}
        helperText="We'll send a verification code to this number"
      />
      <Input
        name="password"
        type="password"
        label="Password"
        icon={Lock}
        placeholder="Min. 8 characters"
        error={errors.password}
      />
      <Input
        name="referral"
        label="Referral code (optional)"
        icon={Gift}
        placeholder="e.g. VP-TUNDE01"
      />

      <label className="flex items-start gap-2.5 text-sm text-[#0A1428]/65 cursor-pointer select-none pt-1">
        <input type="checkbox" required className="w-4 h-4 rounded border-black/20 accent-[#008751] mt-0.5 shrink-0" />
        I agree to VibePay's{" "}
        <span>
          <a href="/terms" className="text-[#008751] font-semibold hover:underline">Terms</a>{" "}
          and{" "}
          <a href="/privacy" className="text-[#008751] font-semibold hover:underline">Privacy Policy</a>
        </span>
      </label>

      {errors.form && (
        <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
          <p className="text-sm text-red-500">{errors.form}</p>
        </div>
      )}

      <Button type="submit" variant="primary" fullWidth icon={ArrowRight} disabled={submitting}>
        {submitting ? "Creating account…" : "Continue"}
      </Button>
    </form>
  );
}

function Step2({ phone, onNext, onBack }) {
  const { verifySignupOtp, resendOtp } = useAuth();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resent, setResent] = useState(false);

  const maskedPhone = phone ? phone.replace(/^(\+?234|0)(\d{3})\d{4}(\d{3})$/, (m, p1, p2, p3) => `${p2}••••${p3}`) : "";

  function handleOtpChange(val, idx) {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    if (val && idx < 5) {
      document.getElementById(`otp-${idx + 1}`)?.focus();
    }
  }

  function handleKeyDown(e, idx) {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      document.getElementById(`otp-${idx - 1}`)?.focus();
    }
  }

  async function handleVerify() {
    const code = otp.join("");
    if (code.length !== 6) {
      setError("Enter the full 6-digit code");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await verifySignupOtp(phone, code);
      onNext();
    } catch (err) {
      setError(err.message || "Invalid or expired code");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setError("");
    try {
      await resendOtp(phone, "signup");
      setResent(true);
      setTimeout(() => setResent(false), 4000);
    } catch (err) {
      setError(err.message || "Could not resend code");
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#E8F5EE] flex items-center justify-center mx-auto mb-4">
          <Phone size={24} className="text-[#008751]" />
        </div>
        <p className="text-[#0A1428]/60 text-sm">
          We sent a 6-digit code to <span className="font-semibold text-[#0A1428]">{maskedPhone || "your phone"}</span>
        </p>
      </div>

      <div className="flex gap-2.5 justify-center">
        {otp.map((digit, idx) => (
          <input
            key={idx}
            id={`otp-${idx}`}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleOtpChange(e.target.value, idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className="w-11 h-13 text-center text-xl font-bold text-[#0A1428] border border-black/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF9F1C] focus:border-transparent transition-all bg-white"
            style={{ height: "52px" }}
          />
        ))}
      </div>

      {error && (
        <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
          <p className="text-sm text-red-500">{error}</p>
        </div>
      )}

      <p className="text-center text-sm text-[#0A1428]/50">
        {resent ? (
          <span className="text-[#008751] font-semibold">Code resent!</span>
        ) : (
          <>Didn't get it?{" "}
            <button type="button" onClick={handleResend} className="font-semibold text-[#FF9F1C] hover:underline">Resend code</button>
          </>
        )}
      </p>

      <Button variant="primary" fullWidth icon={ArrowRight} onClick={handleVerify} disabled={submitting}>
        {submitting ? "Verifying…" : "Verify phone number"}
      </Button>

      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-[#0A1428]/50 hover:text-[#0A1428] mx-auto transition-colors"
      >
        <ArrowLeft size={16} /> Back
      </button>
    </div>
  );
}

function Step3() {
  const router = useRouter();
  return (
    <div className="text-center space-y-5">
      <div className="w-16 h-16 rounded-full bg-[#E8F5EE] flex items-center justify-center mx-auto">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <path d="M6 17L13 24L26 10" stroke="#008751" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div>
        <h3 className="text-xl font-extrabold text-[#0A1428]">You're in.</h3>
        <p className="text-[#0A1428]/55 text-sm mt-2 max-w-xs mx-auto">
          One last step: verify your identity to get your dedicated account number and unlock funding, sending, and bill payments.
        </p>
      </div>
      <div className="bg-[#F8F9FA] rounded-2xl p-4 text-left space-y-1 border border-black/5">
        <p className="text-xs font-semibold text-[#0A1428]/50 uppercase tracking-wide">Next: identity verification</p>
        <p className="text-sm text-[#0A1428]/60">Takes under a minute — we'll ask for your BVN or NIN on your dashboard.</p>
      </div>
      <Button variant="accent" fullWidth icon={ArrowRight} onClick={() => router.push("/dashboard")}>
        Go to my dashboard
      </Button>
    </div>
  );
}

const stepTitles = [
  { title: "Create your account", sub: "Takes less than 2 minutes." },
  { title: "Verify your number", sub: "Confirm the code we sent you." },
  { title: "Wallet created", sub: "You're all set." },
];

function SignupForm() {
  const [step, setStep] = useState(0);
  const [phone, setPhone] = useState("");
  const searchParams = useSearchParams();

  // Supports /signup?verify=<phone> — used when login detects an
  // unverified phone and redirects here instead of showing a dead-end error.
  useEffect(() => {
    const verifyPhone = searchParams.get("verify");
    if (verifyPhone) {
      setPhone(verifyPhone);
      setStep(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-10 font-sans">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=1600&auto=format&fit=crop')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A1428]/85 via-[#0A1428]/75 to-[#008751]/80" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <a href="/"><Logo textClassName="text-white" /></a>
          <p className="text-white/60 text-sm mt-3">Pay smooth.</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-[#F8F9FA] px-8 pt-6 pb-5 border-b border-black/5">
            <StepIndicator current={step} />
            <h1 className="text-center text-lg font-bold text-[#0A1428]">{stepTitles[step].title}</h1>
            <p className="text-center text-sm text-[#0A1428]/45 mt-1">{stepTitles[step].sub}</p>
          </div>

          <div className="px-8 py-8">
            {step === 0 && <Step1 onNext={(p) => { setPhone(p); setStep(1); }} />}
            {step === 1 && <Step2 phone={phone} onNext={() => setStep(2)} onBack={() => setStep(0)} />}
            {step === 2 && <Step3 />}
          </div>
        </div>

        {step === 0 && (
          <p className="text-center text-white/50 text-sm mt-6">
            Already have an account?{" "}
            <a href="/login" className="font-semibold text-white hover:underline">Log in</a>
          </p>
        )}
        <p className="text-center text-white/30 text-xs mt-4">
          © 2026 VibePay. Licensed payment partner: Monnify.
        </p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm />
    </Suspense>
  );
}
