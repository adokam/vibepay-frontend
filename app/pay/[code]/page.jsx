"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, AlertCircle, Store } from "lucide-react";
import Logo from "@/components/layout/Logo";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { api } from "@/lib/api";
import { formatNaira } from "@/lib/format";

export default function PublicPaymentPage() {
  const { code } = useParams();
  const [link, setLink] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [amount, setAmount] = useState("");
  const [payerName, setPayerName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    api.get(`/pay/${code}`)
      .then(({ data }) => setLink(data))
      .catch((err) => setLoadError(err.message || "This payment link isn't valid"));
  }, [code]);

  async function handlePay(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post(`/pay/${code}/pay`, {
        amount: link?.amount ? undefined : Number(amount),
        payerName: payerName || undefined,
      });
      setDone(true);
    } catch (err) {
      setError(err.message || "Payment failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-[#F8F9FA]">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-6"><Logo /></div>

        <div className="bg-white rounded-3xl shadow-sm border border-black/5 overflow-hidden">
          {loadError ? (
            <div className="px-8 py-10 text-center">
              <AlertCircle size={32} className="text-red-400 mx-auto mb-3" />
              <p className="font-bold text-[#0A1428]">Link unavailable</p>
              <p className="text-sm text-[#0A1428]/50 mt-1">{loadError}</p>
            </div>
          ) : !link ? (
            <div className="px-8 py-10 text-center text-sm text-[#0A1428]/40">Loading…</div>
          ) : done ? (
            <div className="px-8 py-10 text-center">
              <div className="w-14 h-14 rounded-full bg-[#E8F5EE] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={28} className="text-[#008751]" />
              </div>
              <p className="font-bold text-[#0A1428] mb-1">Payment successful</p>
              <p className="text-sm text-[#0A1428]/55">Thank you — {link.merchantName} has been notified.</p>
            </div>
          ) : (
            <form onSubmit={handlePay} className="px-8 py-8 space-y-5">
              <div className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#E8F5EE] flex items-center justify-center mx-auto mb-3">
                  <Store size={22} className="text-[#008751]" />
                </div>
                <p className="text-sm text-[#0A1428]/50">Paying</p>
                <p className="font-bold text-[#0A1428] text-lg">{link.merchantName}</p>
                {link.description && <p className="text-sm text-[#0A1428]/55 mt-1">{link.description}</p>}
              </div>

              {link.amount ? (
                <div className="bg-[#F8F9FA] rounded-2xl p-5 text-center border border-black/5">
                  <p className="text-xs text-[#0A1428]/50">Amount</p>
                  <p className="text-3xl font-extrabold text-[#0A1428] mt-1">{formatNaira(link.amount)}</p>
                </div>
              ) : (
                <Input
                  label="Amount (₦)"
                  type="number"
                  placeholder="Enter amount to pay"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              )}

              <Input
                label="Your name (optional)"
                type="text"
                placeholder="For the merchant's records"
                value={payerName}
                onChange={(e) => setPayerName(e.target.value)}
              />

              {error && (
                <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                  <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-500">{error}</p>
                </div>
              )}

              <Button type="submit" variant="primary" fullWidth disabled={submitting || (!link.amount && !amount)}>
                {submitting ? "Processing…" : `Pay ${link.amount ? formatNaira(link.amount) : ""}`}
              </Button>
              <p className="text-center text-xs text-[#0A1428]/35">Secured by VibePay · Licensed payment partner: Monnify.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
