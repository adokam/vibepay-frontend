"use client";

import { useState } from "react";
import { ShieldCheck, AlertCircle, CheckCircle2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useAuth } from "@/lib/auth";
import { useAuthedApi } from "@/lib/useAuthedApi";

export default function KycModal() {
  const { user, kycModalOpen, closeKycModal, updateUser } = useAuth();
  const api = useAuthedApi();

  const [bvn, setBvn] = useState("");
  const [nin, setNin] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // { status: "verified" } once done

  const alreadyVerified = user?.kycStatus === "verified";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!bvn && !nin) {
      setError("Enter your BVN or NIN");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/kyc/submit", {
        bvn: bvn || undefined,
        nin: nin || undefined,
        dateOfBirth,
        address,
      });
      updateUser({ kycStatus: "verified" });
      setResult(data);
    } catch (err) {
      // Monnify's specific rejection reason (e.g. "BVN does not match name
      // provided") comes straight through here — that's what lets the user
      // fix the actual problem instead of guessing.
      setError(err.message || "We couldn't verify those details. Please check and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    setResult(null);
    setError("");
    closeKycModal();
  }

  if (alreadyVerified && !result) return null;

  return (
    <Modal open={kycModalOpen} onClose={handleClose} title={result ? "You're verified!" : "Complete your identity verification"}>
      {result ? (
        <div className="text-center py-4">
          <div className="w-14 h-14 rounded-full bg-[#E8F5EE] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={28} className="text-[#008751]" />
          </div>
          <p className="font-bold text-[#0A1428] mb-1">Identity verified</p>
          <p className="text-sm text-[#0A1428]/55 mb-5">
            Your wallet is ready. Your dedicated account number has been created and is visible on the Wallet page.
          </p>
          <Button variant="primary" fullWidth onClick={handleClose}>Continue</Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-start gap-3 bg-[#E8F5EE] rounded-xl p-4">
            <ShieldCheck size={18} className="text-[#008751] shrink-0 mt-0.5" />
            <p className="text-xs text-[#0A1428]/70 leading-relaxed">
              This unlocks funding, sending, and buying airtime/data/bills. Verification is instant —
              your details are checked automatically and never reviewed manually.
            </p>
          </div>

          <Input
            label="BVN (Bank Verification Number)"
            type="text"
            inputMode="numeric"
            maxLength={11}
            placeholder="11-digit BVN"
            value={bvn}
            onChange={(e) => setBvn(e.target.value.replace(/\D/g, ""))}
            helperText="Or provide your NIN below instead"
          />
          <Input
            label="NIN (optional if BVN provided)"
            type="text"
            inputMode="numeric"
            maxLength={11}
            placeholder="11-digit NIN"
            value={nin}
            onChange={(e) => setNin(e.target.value.replace(/\D/g, ""))}
          />
          <Input
            label="Date of birth"
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            required
          />
          <Input
            label="Residential address"
            type="text"
            placeholder="e.g. 12 Adeola Odeku St, Victoria Island, Lagos"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />

          {error && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
              <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm text-red-500">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <Button type="button" variant="outline" fullWidth onClick={handleClose}>
              I'll do this later
            </Button>
            <Button type="submit" variant="primary" fullWidth disabled={submitting}>
              {submitting ? "Verifying…" : "Verify"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
