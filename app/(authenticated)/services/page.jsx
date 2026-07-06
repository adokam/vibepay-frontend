"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Smartphone, Wifi, Zap, Tv, Droplets, GraduationCap, ShieldCheck, Clock, Percent, AlertCircle, CheckCircle2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import { useAuth } from "@/lib/auth";
import { useAuthedApi } from "@/lib/useAuthedApi";
import { formatNaira } from "@/lib/format";

// ─── Data (bundle prices/labels mirror the backend catalog for display —
// the actual price charged always comes from the server, see
// services.catalog.js in the backend) ────────────────────────────────────────

const networks = [
  { id: "mtn", name: "MTN", color: "#FFCC00", textColor: "#1a1a1a", initials: "MTN" },
  { id: "airtel", name: "Airtel", color: "#E8001C", textColor: "#fff", initials: "AIR" },
  { id: "glo", name: "Glo", color: "#008751", textColor: "#fff", initials: "GLO" },
  { id: "9mobile", name: "9mobile", color: "#006E51", textColor: "#fff", initials: "9MB" },
];

const airtimeAmounts = [100, 200, 500, 1000, 2000, 5000];

const billCategories = [
  { id: "electricity", icon: Zap, label: "Electricity", color: "#FFF1E0", fg: "#FF9F1C",
    providers: ["IKEDC (Ikeja Electric)", "EKEDC (Eko Electric)", "AEDC (Abuja Electric)", "PHED (Port Harcourt Electric)", "KEDCO (Kano Electric)", "EEDC (Enugu Electric)", "BEDC (Benin Electric)"] },
  { id: "cable", icon: Tv, label: "Cable TV", color: "#E8F5EE", fg: "#008751",
    providers: ["DStv", "GOtv", "StarTimes"] },
  { id: "water", icon: Droplets, label: "Water", color: "#E8F0FF", fg: "#4A6CF7",
    providers: ["Lagos Water Corporation", "Abuja Water Board", "Rivers State Water"] },
  { id: "education", icon: GraduationCap, label: "School fees", color: "#FFF5E0", fg: "#FF9F1C",
    providers: ["WAEC", "JAMB", "NECO", "University fees"] },
];

// ─── Sub-components ──────────────────────────────────────────────────────────

function NetworkLogo({ network, selected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-16 h-16 text-sm rounded-2xl font-extrabold flex items-center justify-center transition-all border-2 ${
        selected ? "border-[#008751] scale-105 shadow-md" : "border-transparent"
      }`}
      style={{ backgroundColor: network.color, color: network.textColor }}
    >
      {network.initials}
    </button>
  );
}

function SuccessPanel({ onClose }) {
  return (
    <div className="text-center py-4">
      <div className="w-14 h-14 rounded-full bg-[#E8F5EE] flex items-center justify-center mx-auto mb-4">
        <CheckCircle2 size={28} className="text-[#008751]" />
      </div>
      <p className="font-bold text-[#0A1428] mb-1">Purchase successful</p>
      <p className="text-sm text-[#0A1428]/55 mb-5">Your wallet has been debited and the purchase is complete.</p>
      <Button variant="primary" fullWidth onClick={onClose}>Done</Button>
    </div>
  );
}

function ErrorNotice({ message }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
      <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
      <p className="text-sm text-red-500">{message}</p>
    </div>
  );
}

function AirtimeTab() {
  const { user } = useAuth();
  const api = useAuthedApi();
  const [network, setNetwork] = useState("mtn");
  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState(user?.phone || "");
  const [modal, setModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function confirm() {
    setSubmitting(true);
    setError("");
    try {
      await api.post("/services/airtime", { network, phone, amount: Number(amount) });
      setSuccess(true);
    } catch (err) {
      setError(err.message || "Purchase failed");
    } finally {
      setSubmitting(false);
    }
  }

  function closeModal() {
    setModal(false);
    setSuccess(false);
    setError("");
    if (success) { setAmount(""); }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-[#0A1428]/70 mb-3">Select network</p>
        <div className="flex gap-3">
          {networks.map((n) => (
            <NetworkLogo key={n.id} network={n} selected={network === n.id} onClick={() => setNetwork(n.id)} />
          ))}
        </div>
      </div>

      <Input
        label="Phone number"
        icon={Smartphone}
        type="tel"
        placeholder="08012345678"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        helperText="Defaults to your own number — edit to top up someone else"
      />

      <div>
        <p className="text-sm font-semibold text-[#0A1428]/70 mb-3">Amount (₦)</p>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mb-3">
          {airtimeAmounts.map((a) => (
            <button
              key={a}
              onClick={() => setAmount(String(a))}
              className={`py-3 rounded-xl text-sm font-bold border transition-all ${
                amount === String(a)
                  ? "bg-[#008751] text-white border-[#008751]"
                  : "bg-white text-[#0A1428]/70 border-black/10 hover:border-[#008751]/40"
              }`}
            >
              ₦{a.toLocaleString()}
            </button>
          ))}
        </div>
        <input
          type="number"
          placeholder="Or enter amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full px-4 py-3.5 rounded-xl border border-black/10 text-[#0A1428] placeholder:text-[#0A1428]/30 focus:outline-none focus:ring-2 focus:ring-[#FF9F1C] focus:border-transparent text-sm"
        />
      </div>

      <Button variant="primary" fullWidth disabled={!amount || !phone} onClick={() => setModal(true)}>
        Buy airtime · {formatNaira(amount || 0)}
      </Button>

      <Modal open={modal} onClose={closeModal} title={success ? "Success" : "Confirm airtime purchase"}
        footer={!success && (
          <div className="flex gap-3">
            <Button variant="outline" fullWidth onClick={closeModal}>Cancel</Button>
            <Button variant="primary" fullWidth onClick={confirm} disabled={submitting}>
              {submitting ? "Processing…" : "Confirm & pay"}
            </Button>
          </div>
        )}
      >
        {success ? <SuccessPanel onClose={closeModal} /> : (
          <div className="space-y-4">
            {[
              { label: "Network", value: networks.find((n) => n.id === network)?.name },
              { label: "Phone number", value: phone },
              { label: "Amount", value: formatNaira(amount || 0) },
            ].map((r) => (
              <div key={r.label} className="flex items-center justify-between">
                <span className="text-sm text-[#0A1428]/50">{r.label}</span>
                <span className="text-sm font-bold text-[#0A1428]">{r.value}</span>
              </div>
            ))}
            <ErrorNotice message={error} />
          </div>
        )}
      </Modal>
    </div>
  );
}

function DataTab() {
  const { user } = useAuth();
  const api = useAuthedApi();
  const [bundlesByNetwork, setBundlesByNetwork] = useState({});
  const [network, setNetwork] = useState("mtn");
  const [selected, setSelected] = useState(null);
  const [phone, setPhone] = useState(user?.phone || "");
  const [modal, setModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    api.get("/services/data-bundles").then(({ data }) => setBundlesByNetwork(data)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bundles = bundlesByNetwork[network] || [];
  const selectedBundle = bundles.find((b) => b.id === selected);

  async function confirm() {
    setSubmitting(true);
    setError("");
    try {
      await api.post("/services/data", { network, phone, bundleId: selected });
      setSuccess(true);
    } catch (err) {
      setError(err.message || "Purchase failed");
    } finally {
      setSubmitting(false);
    }
  }

  function closeModal() {
    setModal(false);
    setSuccess(false);
    setError("");
    if (success) setSelected(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-[#0A1428]/70 mb-3">Select network</p>
        <div className="flex gap-3">
          {networks.map((n) => (
            <NetworkLogo key={n.id} network={n} selected={network === n.id}
              onClick={() => { setNetwork(n.id); setSelected(null); }} />
          ))}
        </div>
      </div>

      <Input
        label="Phone number"
        icon={Smartphone}
        type="tel"
        placeholder="08012345678"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        helperText="Defaults to your own number — edit to top up someone else"
      />

      <div>
        <p className="text-sm font-semibold text-[#0A1428]/70 mb-3">Choose a bundle</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {bundles.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelected(b.id)}
              className={`p-4 rounded-2xl text-left border transition-all ${
                selected === b.id
                  ? "bg-[#008751] text-white border-[#008751]"
                  : "bg-white text-[#0A1428] border-black/10 hover:border-[#008751]/40"
              }`}
            >
              <p className="font-extrabold text-lg">{b.label}</p>
              <p className={`text-xs mt-0.5 ${selected === b.id ? "text-white/70" : "text-[#0A1428]/45"}`}>
                Valid {b.validity}
              </p>
              <p className={`font-bold mt-2 ${selected === b.id ? "text-[#FF9F1C]" : "text-[#008751]"}`}>
                {formatNaira(b.price)}
              </p>
            </button>
          ))}
        </div>
      </div>

      <Button variant="primary" fullWidth disabled={!selected || !phone} onClick={() => setModal(true)}>
        {selectedBundle ? `Buy ${selectedBundle.label} · ${formatNaira(selectedBundle.price)}` : "Select a bundle"}
      </Button>

      <Modal open={modal} onClose={closeModal} title={success ? "Success" : "Confirm data purchase"}
        footer={!success && (
          <div className="flex gap-3">
            <Button variant="outline" fullWidth onClick={closeModal}>Cancel</Button>
            <Button variant="primary" fullWidth onClick={confirm} disabled={submitting}>
              {submitting ? "Processing…" : "Confirm & pay"}
            </Button>
          </div>
        )}
      >
        {success ? <SuccessPanel onClose={closeModal} /> : selectedBundle && (
          <div className="space-y-4">
            {[
              { label: "Network", value: networks.find((n) => n.id === network)?.name },
              { label: "Bundle", value: selectedBundle.label },
              { label: "Validity", value: selectedBundle.validity },
              { label: "Phone number", value: phone },
              { label: "Amount", value: formatNaira(selectedBundle.price) },
            ].map((r) => (
              <div key={r.label} className="flex items-center justify-between">
                <span className="text-sm text-[#0A1428]/50">{r.label}</span>
                <span className="text-sm font-bold text-[#0A1428]">{r.value}</span>
              </div>
            ))}
            <ErrorNotice message={error} />
          </div>
        )}
      </Modal>
    </div>
  );
}

function BillsTab() {
  const api = useAuthedApi();
  const [selected, setSelected] = useState(null);
  const [provider, setProvider] = useState("");
  const [meterNo, setMeterNo] = useState("");
  const [amount, setAmount] = useState("");
  const [modal, setModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const cat = billCategories.find((c) => c.id === selected);

  async function confirm() {
    setSubmitting(true);
    setError("");
    try {
      await api.post("/services/bills/pay", {
        category: selected,
        provider,
        customerReference: meterNo,
        amount: Number(amount),
      });
      setSuccess(true);
    } catch (err) {
      setError(err.message || "Payment failed");
    } finally {
      setSubmitting(false);
    }
  }

  function closeModal() {
    setModal(false);
    setSuccess(false);
    setError("");
    if (success) { setProvider(""); setMeterNo(""); setAmount(""); }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-[#0A1428]/70 mb-3">Category</p>
        <div className="grid grid-cols-2 gap-3">
          {billCategories.map((c) => (
            <button
              key={c.id}
              onClick={() => { setSelected(c.id); setProvider(""); }}
              className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all ${
                selected === c.id
                  ? "border-[#008751] bg-[#E8F5EE]"
                  : "border-black/10 bg-white hover:border-[#008751]/30"
              }`}
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: c.color }}>
                <c.icon size={18} style={{ color: c.fg }} />
              </div>
              <span className="text-sm font-bold text-[#0A1428]">{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      {cat && (
        <>
          <div>
            <label className="block text-sm font-semibold text-[#0A1428]/80 mb-2">Provider</label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full px-4 py-3.5 rounded-xl border border-black/10 bg-white text-[#0A1428] focus:outline-none focus:ring-2 focus:ring-[#FF9F1C] text-sm"
            >
              <option value="">Select provider</option>
              {cat.providers.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          <Input
            label={cat.id === "cable" ? "Smart card / Decoder number" : cat.id === "education" ? "Registration number" : "Meter number"}
            type="text"
            placeholder={cat.id === "cable" ? "e.g. 7042012345" : "Enter number"}
            value={meterNo}
            onChange={(e) => setMeterNo(e.target.value)}
          />

          <div>
            <label className="block text-sm font-semibold text-[#0A1428]/80 mb-2">Amount (₦)</label>
            <input
              type="number"
              placeholder="e.g. 5000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-3.5 rounded-xl border border-black/10 text-[#0A1428] placeholder:text-[#0A1428]/30 focus:outline-none focus:ring-2 focus:ring-[#FF9F1C] focus:border-transparent text-sm"
            />
          </div>

          <Button variant="primary" fullWidth disabled={!provider || !meterNo || !amount} onClick={() => setModal(true)}>
            Pay {formatNaira(amount || 0)} — {cat.label}
          </Button>
        </>
      )}

      <Modal open={modal} onClose={closeModal} title={success ? "Success" : "Confirm bill payment"}
        footer={!success && (
          <div className="flex gap-3">
            <Button variant="outline" fullWidth onClick={closeModal}>Cancel</Button>
            <Button variant="primary" fullWidth onClick={confirm} disabled={submitting}>
              {submitting ? "Processing…" : "Confirm & pay"}
            </Button>
          </div>
        )}
      >
        {success ? <SuccessPanel onClose={closeModal} /> : (
          <div className="space-y-4">
            {[
              { label: "Category", value: cat?.label },
              { label: "Provider", value: provider },
              { label: "Reference", value: meterNo },
              { label: "Amount", value: formatNaira(amount || 0) },
            ].map((r) => (
              <div key={r.label} className="flex items-center justify-between">
                <span className="text-sm text-[#0A1428]/50">{r.label}</span>
                <span className="text-sm font-bold text-[#0A1428]">{r.value}</span>
              </div>
            ))}
            <ErrorNotice message={error} />
          </div>
        )}
      </Modal>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

const tabs = [
  { id: "airtime", label: "Airtime", icon: Smartphone },
  { id: "data", label: "Data", icon: Wifi },
  { id: "bills", label: "Bills", icon: Zap },
];

const tips = [
  { icon: ShieldCheck, text: "Every payment is processed securely through our licensed payment partner." },
  { icon: Clock, text: "Airtime and data are delivered in seconds. Bills reflect within a few minutes." },
  { icon: Percent, text: "Become a merchant to buy at wholesale rate and resell at your own price." },
];

function ServicesContent() {
  const searchParams = useSearchParams();
  const initialTab = tabs.some((t) => t.id === searchParams.get("tab")) ? searchParams.get("tab") : "airtime";
  const [tab, setTab] = useState(initialTab);

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 pt-6">
      <h1 className="text-xl md:text-2xl font-bold text-[#0A1428] mb-5">Services</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="flex gap-1 border-b border-black/5 mb-5">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-all ${
                  tab === t.id
                    ? "border-[#008751] text-[#008751]"
                    : "border-transparent text-[#0A1428]/45 hover:text-[#0A1428]/70"
                }`}
              >
                <t.icon size={16} />
                {t.label}
              </button>
            ))}
          </div>

          <Card padding="p-6">
            {tab === "airtime" && <AirtimeTab />}
            {tab === "data" && <DataTab />}
            {tab === "bills" && <BillsTab />}
          </Card>
        </div>

        <div className="hidden lg:block space-y-4">
          <Card variant="flat" padding="p-5">
            <p className="text-xs font-semibold text-[#0A1428]/50 uppercase tracking-wide mb-4">Good to know</p>
            <div className="space-y-4">
              {tips.map((t) => (
                <div key={t.text} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#E8F5EE] flex items-center justify-center shrink-0">
                    <t.icon size={15} className="text-[#008751]" />
                  </div>
                  <p className="text-sm text-[#0A1428]/65 leading-relaxed">{t.text}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={null}>
      <ServicesContent />
    </Suspense>
  );
}
