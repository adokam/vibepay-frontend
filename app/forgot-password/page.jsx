"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/layout/Logo";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Mail, Lock, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/auth";

export default function ForgotPasswordPage() {
  const { forgotPassword, resetPassword } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState(0); // 0: enter identifier, 1: enter code + new password
  const [identifier, setIdentifier] = useState("");
  const [maskedPhone, setMaskedPhone] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function handleRequestCode(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await forgotPassword(identifier);
      setMaskedPhone(result.maskedPhone || "");
      setStep(1);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReset(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      // The reset code was sent to the account's registered phone, not
      // necessarily what the user typed (which may have been their email) —
      // so we submit using the identifier field as-typed; the backend
      // resolves the actual phone on file either way.
      await resetPassword(identifier, code, newPassword);
      setDone(true);
    } catch (err) {
      setError(err.message || "Could not reset your password");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-[#F8F9FA]">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="flex justify-center mb-3"><Logo /></div>
          <p className="text-[#0A1428]/50 text-sm">Reset your password</p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-black/5 overflow-hidden">
          {done ? (
            <div className="px-8 py-10 text-center">
              <div className="w-14 h-14 rounded-full bg-[#E8F5EE] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={28} className="text-[#008751]" />
              </div>
              <p className="font-bold text-[#0A1428] mb-1">Password reset</p>
              <p className="text-sm text-[#0A1428]/55 mb-6">You've been logged out of all devices for security. Log in with your new password.</p>
              <Button variant="primary" fullWidth onClick={() => router.push("/login")}>Go to login</Button>
            </div>
          ) : step === 0 ? (
            <form onSubmit={handleRequestCode} className="px-8 py-8 space-y-5">
              <h1 className="text-lg font-bold text-[#0A1428]">Forgot your password?</h1>
              <p className="text-sm text-[#0A1428]/50 -mt-3">
                Enter your email or phone number. We'll send a reset code by SMS to the phone number on your account.
              </p>
              <Input
                label="Email or phone number"
                icon={Mail}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
              {error && (
                <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                  <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-500">{error}</p>
                </div>
              )}
              <Button type="submit" variant="primary" fullWidth disabled={submitting}>
                {submitting ? "Sending…" : "Send reset code"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="px-8 py-8 space-y-5">
              <h1 className="text-lg font-bold text-[#0A1428]">Enter the code</h1>
              <p className="text-sm text-[#0A1428]/50 -mt-3">
                {maskedPhone ? `Sent to ${maskedPhone}` : "Check your phone for the 6-digit code."}
              </p>
              <Input
                label="6-digit code"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                required
              />
              <Input
                label="New password"
                type="password"
                icon={Lock}
                placeholder="At least 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              {error && (
                <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                  <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-500">{error}</p>
                </div>
              )}
              <Button type="submit" variant="primary" fullWidth disabled={submitting}>
                {submitting ? "Resetting…" : "Reset password"}
              </Button>
            </form>
          )}
        </div>

        <p className="text-center text-sm text-[#0A1428]/45 mt-6">
          <a href="/login" className="font-semibold text-[#008751] hover:underline">Back to login</a>
        </p>
      </div>
    </div>
  );
}
