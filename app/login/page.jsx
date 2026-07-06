"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/layout/Logo";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { ArrowRight, Mail, Lock, AlertCircle } from "lucide-react";
import { useAuth } from "@/lib/auth";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(identifier, password);
      router.replace("/dashboard");
    } catch (err) {
      // Backend resends a fresh OTP and flags this specific case when the
      // phone hasn't been verified yet — send them to finish that instead
      // of just showing a generic error.
      if (err.details?.code === "PHONE_NOT_VERIFIED") {
        router.push(`/signup?verify=${encodeURIComponent(err.details.destination)}`);
        return;
      }
      setError(err.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-10 font-sans">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1556742111-a301076d9d18?q=80&w=1600&auto=format&fit=crop')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A1428]/85 via-[#0A1428]/75 to-[#008751]/80" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <Logo textClassName="text-white" />
          <p className="text-white/60 text-sm mt-3">Pay bills, buy airtime &amp; data — the smooth way.</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-[#F8F9FA] px-8 py-5 border-b border-black/5">
            <h1 className="text-center text-lg font-bold text-[#0A1428]">Log in to your wallet</h1>
          </div>
          <form onSubmit={handleSubmit} className="px-8 py-8 space-y-5">
            <Input
              label="Email or phone number"
              type="text"
              icon={Mail}
              placeholder="you@example.com or 08012345678"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold text-[#0A1428]/80">Password</label>
                <a href="/forgot-password" className="text-xs font-semibold text-[#008751] hover:underline">Forgot password?</a>
              </div>
              <Input
                type="password"
                icon={Lock}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-red-500">{error}</p>
              </div>
            )}

            <Button type="submit" variant="primary" fullWidth icon={ArrowRight} disabled={submitting}>
              {submitting ? "Logging in…" : "Log in"}
            </Button>

            <p className="text-center text-sm text-[#0A1428]/55 pt-1">
              New to VibePay?{" "}
              <a href="/signup" className="font-semibold text-[#FF9F1C] hover:underline">Create an account</a>
            </p>
          </form>
        </div>

        <p className="text-center text-white/40 text-xs mt-8">
          © 2026 VibePay. Licensed payment partner: Monnify.
        </p>
      </div>
    </div>
  );
}
