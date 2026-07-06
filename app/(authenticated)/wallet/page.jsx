"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Copy, Check, Eye, EyeOff, ArrowDownLeft, ArrowUpRight,
  Plus, Smartphone, Wifi, Receipt, AlertCircle,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import { useAuthedApi } from "@/lib/useAuthedApi";
import { formatNaira } from "@/lib/format";

const FILTERS = [
  { label: "All", direction: undefined },
  { label: "Money in", direction: "in" },
  { label: "Money out", direction: "out" },
];

function iconForType(type) {
  if (type === "airtime") return Smartphone;
  if (type === "data") return Wifi;
  if (type === "wallet_funding" || type === "referral_bonus") return ArrowDownLeft;
  return Receipt;
}

function FundModal({ open, onClose, wallet }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard?.writeText(wallet?.virtualAccountNumber || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Modal open={open} onClose={onClose} title="Fund your wallet"
      footer={<Button variant="primary" fullWidth onClick={onClose}>Done</Button>}>
      {wallet?.virtualAccountNumber ? (
        <div className="space-y-4">
          <p className="text-sm text-[#0A1428]/60">
            Transfer any amount to the account below from any Nigerian bank. Your wallet is credited automatically within seconds.
          </p>
          <div className="bg-[#F8F9FA] rounded-2xl p-5 border border-black/5 space-y-3">
            {[
              { label: "Bank", value: wallet.virtualAccountBank },
              { label: "Account number", value: wallet.virtualAccountNumber },
              { label: "Account name", value: wallet.virtualAccountName },
            ].map((r) => (
              <div key={r.label} className="flex items-center justify-between">
                <span className="text-xs text-[#0A1428]/50">{r.label}</span>
                <span className="text-sm font-bold text-[#0A1428] font-mono">{r.value}</span>
              </div>
            ))}
          </div>
          <button
            onClick={copy}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-black/10 text-sm font-semibold text-[#0A1428]/70 hover:bg-black/[0.025] transition-colors"
          >
            {copied ? <Check size={16} className="text-[#008751]" /> : <Copy size={16} />}
            {copied ? "Copied!" : "Copy account number"}
          </button>
        </div>
      ) : (
        <div className="text-center py-4">
          <p className="text-sm text-[#0A1428]/60">
            Complete identity verification first to get your dedicated account number.
          </p>
        </div>
      )}
    </Modal>
  );
}

function WithdrawModal({ open, onClose, wallet, onSuccess }) {
  const api = useAuthedApi();
  const [accounts, setAccounts] = useState([]);
  const [amount, setAmount] = useState("");
  const [bankAccountId, setBankAccountId] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    api.get("/users/me/bank-accounts").then(({ data }) => {
      setAccounts(data);
      if (data.length) setBankAccountId(data[0].id);
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function handleSubmit() {
    setError("");
    if (!amount || !bankAccountId || pin.length !== 4) {
      setError("Fill in all fields, including your 4-digit PIN");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/wallet/withdraw", { amount: Number(amount), bankAccountId, pin });
      onSuccess();
      onClose();
      setAmount(""); setPin("");
    } catch (err) {
      setError(err.message || "Withdrawal failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Withdraw to bank"
      footer={
        <div className="flex gap-3">
          <Button variant="outline" fullWidth onClick={onClose}>Cancel</Button>
          <Button variant="primary" fullWidth onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Processing…" : "Confirm withdrawal"}
          </Button>
        </div>
      }>
      <div className="space-y-4">
        <div className="bg-[#E8F5EE] rounded-xl p-4">
          <p className="text-xs text-[#008751] font-semibold">Available balance</p>
          <p className="text-2xl font-extrabold text-[#008751] mt-1">{formatNaira(wallet?.balance)}</p>
        </div>
        <Input label="Amount (₦)" type="number" placeholder="Enter amount to withdraw" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <div>
          <label className="block text-sm font-semibold text-[#0A1428]/80 mb-2">Destination bank</label>
          {accounts.length === 0 ? (
            <p className="text-sm text-[#0A1428]/45">
              No bank accounts saved yet — add one from your <a href="/profile" className="text-[#008751] font-semibold hover:underline">Profile</a> page first.
            </p>
          ) : (
            <select value={bankAccountId} onChange={(e) => setBankAccountId(e.target.value)}
              className="w-full px-4 py-3.5 rounded-xl border border-black/10 bg-white text-[#0A1428] focus:outline-none focus:ring-2 focus:ring-[#FF9F1C] text-sm">
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.bankName} — {a.accountNumber}</option>
              ))}
            </select>
          )}
        </div>
        <Input label="Transaction PIN" type="password" inputMode="numeric" maxLength={4} placeholder="4-digit PIN" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} />

        {error && (
          <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
            <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-500">{error}</p>
          </div>
        )}
        <p className="text-xs text-[#0A1428]/40">Withdrawals reflect within 5 minutes. A small processing fee applies for instant transfer.</p>
      </div>
    </Modal>
  );
}

export default function WalletPage() {
  const api = useAuthedApi();
  const [wallet, setWallet] = useState(null);
  const [hidden, setHidden] = useState(false);
  const [filter, setFilter] = useState("All");
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fundModal, setFundModal] = useState(false);
  const [withdrawModal, setWithdrawModal] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.get("/wallet"),
      api.get("/transactions", { params: { limit: 30, direction: FILTERS.find(f => f.label === filter)?.direction } }),
    ])
      .then(([w, t]) => { setWallet(w.data); setTransactions(t.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  useEffect(load, [load]);

  function copyAccount() {
    navigator.clipboard?.writeText(wallet?.virtualAccountNumber || "");
  }

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 pt-6">
      <h1 className="text-xl md:text-2xl font-bold text-[#0A1428] mb-6">Wallet</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-5">
          <Card variant="green" padding="p-6" className="relative overflow-hidden shadow-lg">
            <svg className="absolute -right-6 -top-10 opacity-25" width="220" height="220" viewBox="0 0 220 220" fill="none">
              <path d="M0 140 C 50 90, 90 190, 140 130 S 200 60, 220 100" stroke="#FF9F1C" strokeWidth="2" fill="none" />
              <path d="M0 170 C 50 120, 90 220, 140 160 S 200 90, 220 130" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
            </svg>
            <div className="relative flex items-center justify-between">
              <p className="text-white/70 text-sm font-medium">Total balance</p>
              <button onClick={() => setHidden(v => !v)} className="text-white/60 hover:text-white">
                {hidden ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <p className="relative text-white text-4xl font-extrabold mt-2 tracking-tight">
              {loading ? "···" : hidden ? "₦ ••••••" : formatNaira(wallet?.balance)}
            </p>

            <div className="relative flex gap-3 mt-6">
              <Button variant="outline" size="sm" icon={Plus} iconPosition="left"
                className="flex-1 !bg-white !text-[#008751] hover:!bg-white/90 justify-center"
                onClick={() => setFundModal(true)}>
                Fund wallet
              </Button>
              <Button variant="outline" size="sm" icon={ArrowUpRight} iconPosition="left"
                className="flex-1 !border-white/25 !text-white !bg-transparent hover:!bg-white/10 justify-center"
                onClick={() => setWithdrawModal(true)}>
                Withdraw
              </Button>
            </div>
          </Card>

          <Card padding="p-5">
            <p className="text-xs font-semibold text-[#0A1428]/50 uppercase tracking-wide mb-3">Your dedicated account</p>
            {wallet?.virtualAccountNumber ? (
              <>
                <div className="space-y-3">
                  {[
                    { label: "Bank", value: wallet.virtualAccountBank },
                    { label: "Account number", value: wallet.virtualAccountNumber },
                    { label: "Account name", value: wallet.virtualAccountName },
                  ].map((r) => (
                    <div key={r.label} className="flex items-center justify-between">
                      <span className="text-sm text-[#0A1428]/50">{r.label}</span>
                      <span className="text-sm font-bold text-[#0A1428] font-mono">{r.value}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={copyAccount}
                  className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-black/10 text-sm font-semibold text-[#0A1428]/70 hover:bg-black/[0.025] transition-colors"
                >
                  <Copy size={16} />
                  Copy account number
                </button>
              </>
            ) : (
              <p className="text-sm text-[#0A1428]/50">
                Complete identity verification to get your dedicated account number.
              </p>
            )}
          </Card>
        </div>

        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-[#0A1428]">Transactions</h2>
          </div>
          <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
            {FILTERS.map((f) => (
              <button
                key={f.label}
                onClick={() => setFilter(f.label)}
                className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                  filter === f.label
                    ? "bg-[#0A1428] text-white"
                    : "bg-white text-[#0A1428]/55 border border-black/10 hover:border-[#0A1428]/20"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <Card padding="p-0" className="overflow-hidden divide-y divide-black/5">
            {loading && <p className="p-6 text-sm text-[#0A1428]/40">Loading…</p>}
            {!loading && transactions.length === 0 && (
              <p className="p-6 text-sm text-[#0A1428]/40">No transactions yet.</p>
            )}
            {transactions.map((t) => {
              const Icon = iconForType(t.type);
              return (
                <div key={t.id} className="flex items-center gap-3.5 px-5 py-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: t.direction === "in" ? "#E8F5EE" : "#FFF1E0" }}>
                    <Icon size={17} style={{ color: t.direction === "in" ? "#008751" : "#FF9F1C" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#0A1428] truncate">{t.description}</p>
                    <p className="text-xs text-[#0A1428]/45 mt-0.5">{new Date(t.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-sm font-bold ${t.direction === "in" ? "text-[#008751]" : "text-[#0A1428]"}`}>
                      {t.direction === "in" ? "+" : "-"}{formatNaira(t.amount)}
                    </p>
                    <Badge tone={t.status === "success" ? "green" : t.status === "failed" ? "red" : "orange"} className="mt-1 text-[10px]">
                      {t.status}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </Card>
        </div>
      </div>

      <FundModal open={fundModal} onClose={() => setFundModal(false)} wallet={wallet} />
      <WithdrawModal open={withdrawModal} onClose={() => setWithdrawModal(false)} wallet={wallet} onSuccess={load} />
    </div>
  );
}
