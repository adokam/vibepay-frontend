"use client";

import { useState, useEffect, useCallback } from "react";
import {
  TrendingUp, Link2, ArrowDownToLine,
  Smartphone, Wifi, Receipt, Copy, Check,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import { useAuthedApi } from "@/lib/useAuthedApi";
import { formatNaira } from "@/lib/format";

function getTxIcon(description = "") {
  if (/airtime/i.test(description)) return Smartphone;
  if (/data/i.test(description)) return Wifi;
  return Receipt;
}

// ─── Payment link generator ──────────────────────────────────────────────────

function GenerateLinkModal({ open, onClose }) {
  const api = useAuthedApi();
  const [copied, setCopied] = useState(false);
  const [amount, setAmount] = useState("");
  const [desc, setDesc] = useState("");
  const [link, setLink] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    setSubmitting(true);
    setError("");
    try {
      const { data } = await api.post("/merchant/payment-links", {
        amount: amount ? Number(amount) : undefined,
        description: desc || undefined,
      });
      setLink(`https://vibepay.ng/pay/${data.code}`);
    } catch (err) {
      setError(err.message || "Could not generate link");
    } finally {
      setSubmitting(false);
    }
  }

  function copyLink() {
    navigator.clipboard?.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleClose() {
    onClose();
    setLink(""); setAmount(""); setDesc(""); setError("");
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Generate payment link"
      footer={
        link ? (
          <Button variant="primary" fullWidth icon={copied ? Check : Copy} onClick={copyLink}>
            {copied ? "Copied!" : "Copy link"}
          </Button>
        ) : (
          <div className="flex gap-3">
            <Button variant="outline" fullWidth onClick={handleClose}>Cancel</Button>
            <Button variant="primary" fullWidth onClick={generate} disabled={submitting}>
              {submitting ? "Generating…" : "Generate link"}
            </Button>
          </div>
        )
      }
    >
      {!link ? (
        <div className="space-y-4">
          <Input
            label="Amount (₦)"
            type="number"
            placeholder="e.g. 5000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            helperText="Leave blank to let the customer enter their own amount"
          />
          <Input
            label="Description (optional)"
            type="text"
            placeholder="e.g. Payment for data bundle"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-[#F8F9FA] rounded-xl p-4 border border-black/5">
            <p className="text-xs text-[#0A1428]/50 font-medium mb-1">Your payment link</p>
            <p className="text-sm font-mono text-[#0A1428] break-all">{link}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-[#0A1428]/50">Amount</span><p className="font-bold text-[#0A1428]">{amount ? formatNaira(amount) : "Customer's choice"}</p></div>
            <div><span className="text-[#0A1428]/50">Expires</span><p className="font-bold text-[#0A1428]">Never</p></div>
          </div>
          <p className="text-xs text-[#0A1428]/40">Share this link via WhatsApp, SMS, or show the QR code to your customer.</p>
        </div>
      )}
    </Modal>
  );
}

// ─── Withdrawal modal (same wallet as personal transactions) ────────────────

function WithdrawModal({ open, onClose, walletBalance, onSuccess }) {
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
      }
    >
      <div className="space-y-4">
        <div className="bg-[#E8F5EE] rounded-xl p-4">
          <p className="text-xs text-[#008751] font-semibold">Available to withdraw</p>
          <p className="text-2xl font-extrabold text-[#008751] mt-1">{formatNaira(walletBalance)}</p>
        </div>
        <Input label="Amount (₦)" type="number" placeholder="Enter amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <div>
          <label className="block text-sm font-semibold text-[#0A1428]/80 mb-2">Bank account</label>
          {accounts.length === 0 ? (
            <p className="text-sm text-[#0A1428]/45">
              No bank accounts saved yet — add one from your <a href="/profile" className="text-[#008751] font-semibold hover:underline">Profile</a> page first.
            </p>
          ) : (
            <select value={bankAccountId} onChange={(e) => setBankAccountId(e.target.value)}
              className="w-full px-4 py-3.5 rounded-xl border border-black/10 bg-white text-[#0A1428] focus:outline-none focus:ring-2 focus:ring-[#FF9F1C] text-sm">
              {accounts.map((a) => <option key={a.id} value={a.id}>{a.bankName} — {a.accountNumber}</option>)}
            </select>
          )}
        </div>
        <Input label="Transaction PIN" type="password" inputMode="numeric" maxLength={4} placeholder="4-digit PIN" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <p className="text-xs text-[#0A1428]/40">Withdrawals typically reflect within 5 minutes. A small processing fee may apply.</p>
      </div>
    </Modal>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function MerchantPage() {
  const api = useAuthedApi();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [linkModal, setLinkModal] = useState(false);
  const [withdrawModal, setWithdrawModal] = useState(false);

  const load = useCallback(() => {
    api.get("/merchant/dashboard").then(({ data }) => setStats(data)).catch(() => {}).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(load, [load]);

  const profile = stats?.profile;

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 pt-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[#0A1428]">Merchant dashboard</h1>
          <p className="text-xs text-[#0A1428]/45 mt-0.5">{new Date().toLocaleDateString("en-NG", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
        </div>
        <Badge tone="green">Active</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Card padding="p-4 lg:p-5">
              <p className="text-xs text-[#0A1428]/50 font-medium">Today's sales</p>
              <p className="text-xl lg:text-2xl font-extrabold text-[#0A1428] mt-1">{loading ? "···" : formatNaira(stats?.todaySales)}</p>
            </Card>
            <Card padding="p-4 lg:p-5">
              <p className="text-xs text-[#0A1428]/50 font-medium">Profit earned</p>
              <p className="text-xl lg:text-2xl font-extrabold text-[#0A1428] mt-1">{loading ? "···" : formatNaira(stats?.todayProfit)}</p>
            </Card>
            <Card padding="p-4 lg:p-5">
              <p className="text-xs text-[#0A1428]/50 font-medium">Transactions</p>
              <p className="text-xl lg:text-2xl font-extrabold text-[#0A1428] mt-1">{loading ? "···" : stats?.todayTransactionCount ?? 0}</p>
            </Card>
            <Card padding="p-4 lg:p-5">
              <p className="text-xs text-[#0A1428]/50 font-medium">Wallet balance</p>
              <p className="text-xl lg:text-2xl font-extrabold text-[#0A1428] mt-1">{loading ? "···" : formatNaira(stats?.walletBalance)}</p>
            </Card>
          </div>

          <div>
            <h2 className="font-bold text-[#0A1428] mb-3">Today's transactions</h2>
            <Card padding="p-0" className="overflow-hidden divide-y divide-black/5">
              {loading && <p className="px-5 py-6 text-sm text-[#0A1428]/40">Loading…</p>}
              {!loading && (!stats?.recentTransactions || stats.recentTransactions.length === 0) && (
                <p className="px-5 py-6 text-sm text-[#0A1428]/40">No sales yet today — share your payment link to get started.</p>
              )}
              {stats?.recentTransactions?.map((t) => {
                const Icon = getTxIcon(t.description);
                return (
                  <div key={t.id} className="flex items-center gap-3.5 px-5 py-4">
                    <div className="w-10 h-10 rounded-xl bg-[#E8F5EE] flex items-center justify-center shrink-0">
                      <Icon size={17} className="text-[#008751]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#0A1428] truncate">{t.description}</p>
                      <p className="text-xs text-[#0A1428]/40 mt-0.5">{new Date(t.createdAt).toLocaleTimeString()}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-[#0A1428]">{formatNaira(t.amount)}</p>
                    </div>
                  </div>
                );
              })}
            </Card>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
            <Button variant="primary" fullWidth icon={Link2} iconPosition="left" onClick={() => setLinkModal(true)}>
              Payment link
            </Button>
            <Button variant="outline" fullWidth icon={ArrowDownToLine} iconPosition="left" onClick={() => setWithdrawModal(true)}>
              Withdraw
            </Button>
          </div>

          <Card variant="flat" padding="p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#FFF1E0] flex items-center justify-center shrink-0">
                <TrendingUp size={15} className="text-[#FF9F1C]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0A1428]">You're earning on every sale</p>
                <p className="text-xs text-[#0A1428]/50 mt-1">
                  Your current markup: <span className="font-semibold text-[#008751]">
                    {profile ? `${Number(profile.markupAirtimePercent)}% on airtime, ₦${Number(profile.markupDataFlat)}/bundle on data` : "—"}
                  </span>.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <GenerateLinkModal open={linkModal} onClose={() => setLinkModal(false)} />
      <WithdrawModal open={withdrawModal} onClose={() => setWithdrawModal(false)} walletBalance={stats?.walletBalance} onSuccess={load} />
    </div>
  );
}
