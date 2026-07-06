"use client";

import { useState, useEffect } from "react";
import {
  Smartphone, Wifi, Receipt, Link2,
  Plus, Eye, EyeOff, ChevronRight, ArrowDownLeft, ArrowUpRight,
  Clock, Store,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { useAuth } from "@/lib/auth";
import { useAuthedApi } from "@/lib/useAuthedApi";
import { formatNaira } from "@/lib/format";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function WalletCard({ wallet, loading }) {
  const [hidden, setHidden] = useState(false);
  return (
    <Card variant="green" padding="p-6 md:p-7" className="relative overflow-hidden shadow-lg">
      <svg className="absolute -right-6 -top-10 opacity-25" width="220" height="220" viewBox="0 0 220 220" fill="none">
        <path d="M0 140 C 50 90, 90 190, 140 130 S 200 60, 220 100" stroke="#FF9F1C" strokeWidth="2" fill="none" />
        <path d="M0 170 C 50 120, 90 220, 140 160 S 200 90, 220 130" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
      </svg>
      <div className="relative flex items-center justify-between">
        <p className="text-white/70 text-sm font-medium">Wallet balance</p>
        <button onClick={() => setHidden(v => !v)} className="text-white/60 hover:text-white" aria-label="Toggle balance">
          {hidden ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      <p className="relative text-white text-4xl md:text-5xl font-extrabold mt-2 tracking-tight">
        {loading ? "···" : hidden ? "₦ ••••••" : formatNaira(wallet?.balance)}
      </p>
      <p className="relative text-white/55 text-xs mt-1.5 font-mono">
        {wallet?.virtualAccountNumber
          ? `Acct: ${wallet.virtualAccountNumber} · ${wallet.virtualAccountBank}`
          : "Complete identity verification to get your account number"}
      </p>
      <div className="relative flex gap-3 mt-6">
        <a href="/wallet" className="flex-1 md:flex-none">
          <Button variant="outline" size="sm" icon={Plus} iconPosition="left"
            className="w-full md:px-6 !bg-white !text-[#008751] hover:!bg-white/90 justify-center">
            Fund wallet
          </Button>
        </a>
        <a href="/wallet" className="flex-1 md:flex-none">
          <Button variant="outline" size="sm" icon={ArrowUpRight} iconPosition="left"
            className="w-full md:px-6 !border-white/25 !text-white !bg-transparent hover:!bg-white/10 justify-center">
            Withdraw
          </Button>
        </a>
      </div>
    </Card>
  );
}

const quickActions = [
  { icon: Smartphone, label: "Buy Airtime", bg: "#FFF1E0", fg: "#FF9F1C", href: "/services?tab=airtime" },
  { icon: Wifi, label: "Buy Data", bg: "#E8F5EE", fg: "#008751", href: "/services?tab=data" },
  { icon: Receipt, label: "Pay Bills", bg: "#FFF1E0", fg: "#FF9F1C", href: "/services?tab=bills" },
  { icon: Link2, label: "Pay Link", bg: "#E8F5EE", fg: "#008751", href: "/merchant" },
];

function QuickActions() {
  return (
    <div className="grid grid-cols-4 gap-3 mt-6">
      {quickActions.map((a) => (
        <a key={a.label} href={a.href}
          className="flex flex-col items-center gap-2 bg-white rounded-2xl py-4 px-2 border border-black/5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: a.bg }}>
            <a.icon size={20} style={{ color: a.fg }} />
          </div>
          <span className="text-[11px] font-semibold text-[#0A1428]/75 text-center leading-tight">{a.label}</span>
        </a>
      ))}
    </div>
  );
}

// ── Role-specific blocks ──────────────────────────────────────────────────────

/** Approved merchant: shows today's summary with link to merchant dashboard */
function MerchantStrip() {
  const api = useAuthedApi();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/merchant/dashboard").then(({ data }) => setStats(data)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card variant="dark" padding="p-5" className="mt-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/55 text-xs font-medium">Merchant · Today</p>
          <div className="flex items-baseline gap-5 mt-1.5">
            <div>
              <span className="text-white font-extrabold text-xl">{formatNaira(stats?.todaySales || 0)}</span>
              <span className="text-white/45 text-xs ml-1.5">sales</span>
            </div>
            <div>
              <span className="text-[#FF9F1C] font-extrabold text-xl">{formatNaira(stats?.todayProfit || 0)}</span>
              <span className="text-white/45 text-xs ml-1.5">profit</span>
            </div>
          </div>
        </div>
        <a href="/merchant" className="text-white/60 hover:text-white transition-colors" aria-label="Merchant dashboard">
          <ChevronRight size={20} />
        </a>
      </div>
    </Card>
  );
}

/** pending_merchant: application submitted, waiting for approval */
function PendingStrip() {
  return (
    <Card variant="flat" padding="p-5" className="mt-6 border border-[#FF9F1C]/30">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-[#FFF1E0] flex items-center justify-center shrink-0">
          <Clock size={20} className="text-[#FF9F1C]" />
        </div>
        <div className="flex-1">
          <p className="font-bold text-[#0A1428]">Merchant application under review</p>
          <p className="text-sm text-[#0A1428]/55 mt-1">
            We're reviewing your application. This usually takes 1–2 business days.
            We'll notify you by SMS and email once it's approved.
          </p>
          <Badge tone="orange" className="mt-3">Pending approval</Badge>
        </div>
      </div>
    </Card>
  );
}

/** Regular user: prompt to become a merchant */
function BecomeMerchantStrip() {
  return (
    <Card variant="flat" padding="p-5" className="mt-6 border border-dashed border-[#008751]/30">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-[#E8F5EE] flex items-center justify-center shrink-0">
          <Store size={20} className="text-[#008751]" />
        </div>
        <div className="flex-1">
          <p className="font-bold text-[#0A1428]">Earn by selling bills & airtime</p>
          <p className="text-sm text-[#0A1428]/55 mt-1">
            Become a VibePay merchant. Buy at wholesale rate, sell at your price — keep the profit.
          </p>
          <a href="/merchant/apply">
            <Button variant="primary" size="sm" className="mt-4">Apply to become a merchant</Button>
          </a>
        </div>
      </div>
    </Card>
  );
}

function iconForType(type) {
  if (type === "airtime") return Smartphone;
  if (type === "data") return Wifi;
  if (type === "wallet_funding") return ArrowDownLeft;
  return Receipt;
}

function TransactionsList() {
  const api = useAuthedApi();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/transactions", { params: { limit: 4 } })
      .then(({ data }) => setTransactions(data))
      .catch(() => {})
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mt-7">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-bold text-[#0A1428]">Recent transactions</h2>
        <a href="/wallet" className="text-xs font-semibold text-[#008751]">View all</a>
      </div>
      <Card padding="p-0" className="overflow-hidden divide-y divide-black/5">
        {loading && <p className="px-5 py-6 text-sm text-[#0A1428]/40">Loading…</p>}
        {!loading && transactions.length === 0 && (
          <p className="px-5 py-6 text-sm text-[#0A1428]/40">No transactions yet — your first purchase will show up here.</p>
        )}
        {transactions.map((t) => {
          const Icon = iconForType(t.type);
          return (
            <div key={t.id} className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: t.direction === "in" ? "#E8F5EE" : "#FFF1E0" }}>
                  <Icon size={17} style={{ color: t.direction === "in" ? "#008751" : "#FF9F1C" }} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0A1428]">{t.description}</p>
                  <p className="text-xs text-[#0A1428]/45 mt-0.5">{new Date(t.createdAt).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-sm font-bold ${t.direction === "in" ? "text-[#008751]" : "text-[#0A1428]"}`}>
                  {t.direction === "in" ? "+" : "-"}{formatNaira(t.amount)}
                </span>
                <ChevronRight size={14} className="text-[#0A1428]/25" />
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const api = useAuthedApi();
  const [wallet, setWallet] = useState(null);
  const [walletLoading, setWalletLoading] = useState(true);

  useEffect(() => {
    api.get("/wallet")
      .then(({ data }) => setWallet(data))
      .catch(() => {})
      .finally(() => setWalletLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const firstName = user?.fullName?.split(" ")[0] || "";

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 pt-6">
      <p className="text-sm text-[#0A1428]/50">{greeting()}</p>
      <h1 className="text-xl md:text-2xl font-bold text-[#0A1428] -mt-0.5">{firstName}</h1>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <WalletCard wallet={wallet} loading={walletLoading} />
          <QuickActions />
          {user?.role === "merchant" && <MerchantStrip />}
          {user?.role === "pending_merchant" && <PendingStrip />}
          {user?.role === "user" && <BecomeMerchantStrip />}
          <div className="lg:hidden">
            <TransactionsList />
          </div>
        </div>
        <div className="hidden lg:block">
          <TransactionsList />
        </div>
      </div>
    </div>
  );
}
