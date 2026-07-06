"use client";

import { useState, useEffect } from "react";
import {
  User, Mail, Phone, Lock, Bell, Shield, CreditCard,
  ChevronRight, LogOut, Store, HelpCircle, FileText,
  AlertCircle,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import { useAuth } from "@/lib/auth";
import { useAuthedApi } from "@/lib/useAuthedApi";

const BANKS = ["Access Bank", "First Bank", "GTBank", "Zenith Bank", "UBA", "Fidelity Bank", "Wema Bank", "Kuda Bank", "Opay", "Moniepoint"];

function Toggle({ on, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className={`w-11 h-6 rounded-full transition-all duration-200 flex items-center px-0.5 shrink-0 ${on ? "bg-[#008751]" : "bg-black/15"}`}
      aria-pressed={on}
    >
      <span className={`w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${on ? "translate-x-5" : "translate-x-0"}`} />
    </button>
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

function EditNameModal({ open, onClose, onSaved }) {
  const { user } = useAuth();
  const api = useAuthedApi();
  const [name, setName] = useState(user?.fullName || "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { if (open) setName(user?.fullName || ""); }, [open, user]);

  async function save() {
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.patch("/users/me", { fullName: name });
      onSaved(data);
      onClose();
    } catch (err) {
      setError(err.message || "Could not update name");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit name"
      footer={
        <div className="flex gap-3">
          <Button variant="outline" fullWidth onClick={onClose}>Cancel</Button>
          <Button variant="primary" fullWidth onClick={save} disabled={submitting || !name.trim()}>
            {submitting ? "Saving…" : "Save changes"}
          </Button>
        </div>
      }>
      <div className="space-y-4">
        <Input label="Full name" icon={User} value={name} onChange={(e) => setName(e.target.value)} />
        <ErrorNotice message={error} />
      </div>
    </Modal>
  );
}

function EditPhoneModal({ open, onClose, onSaved }) {
  const api = useAuthedApi();
  const [step, setStep] = useState(0);
  const [newPhone, setNewPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function reset() { setStep(0); setNewPhone(""); setCode(""); setError(""); }

  async function requestChange() {
    setError("");
    setSubmitting(true);
    try {
      await api.post("/users/me/phone/request-change", { newPhone });
      setStep(1);
    } catch (err) {
      setError(err.message || "Could not send verification code");
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmChange() {
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/users/me/phone/confirm-change", { newPhone, code });
      onSaved(data);
      onClose();
      reset();
    } catch (err) {
      setError(err.message || "Invalid or expired code");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={() => { onClose(); reset(); }} title="Change phone number"
      footer={
        <Button variant="primary" fullWidth onClick={step === 0 ? requestChange : confirmChange} disabled={submitting}>
          {submitting ? "Please wait…" : step === 0 ? "Send verification code" : "Confirm new number"}
        </Button>
      }>
      <div className="space-y-4">
        {step === 0
          ? <Input label="New phone number" icon={Phone} type="tel" placeholder="08012345678" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} />
          : (
            <>
              <p className="text-sm text-[#0A1428]/60">Enter the 6-digit code sent to your new number.</p>
              <Input label="6-digit code" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
            </>
          )
        }
        <ErrorNotice message={error} />
      </div>
    </Modal>
  );
}

function PinModal({ open, onClose, mode, onSaved }) {
  const api = useAuthedApi();
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function reset() { setCurrentPin(""); setNewPin(""); setConfirmPin(""); setError(""); }

  async function save() {
    setError("");
    if (newPin.length !== 4) return setError("PIN must be exactly 4 digits");
    if (newPin !== confirmPin) return setError("PINs don't match");
    if (mode === "change" && currentPin.length !== 4) return setError("Enter your current PIN");

    setSubmitting(true);
    try {
      if (mode === "set") {
        await api.post("/users/me/pin", { pin: newPin });
      } else {
        await api.patch("/users/me/pin", { currentPin, newPin });
      }
      onSaved();
      onClose();
      reset();
    } catch (err) {
      setError(err.message || "Could not update PIN");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={() => { onClose(); reset(); }} title={mode === "set" ? "Set transaction PIN" : "Change transaction PIN"}
      footer={
        <div className="flex gap-3">
          <Button variant="outline" fullWidth onClick={onClose}>Cancel</Button>
          <Button variant="primary" fullWidth onClick={save} disabled={submitting}>
            {submitting ? "Saving…" : mode === "set" ? "Set PIN" : "Update PIN"}
          </Button>
        </div>
      }>
      <div className="space-y-4">
        {mode === "change" && (
          <Input label="Current PIN" type="password" inputMode="numeric" maxLength={4} icon={Lock} placeholder="4-digit PIN" value={currentPin} onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ""))} />
        )}
        <Input label="New PIN" type="password" inputMode="numeric" maxLength={4} icon={Lock} placeholder="4-digit PIN"
          helperText="Used to confirm all transactions" value={newPin} onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))} />
        <Input label="Confirm new PIN" type="password" inputMode="numeric" maxLength={4} icon={Lock} placeholder="4-digit PIN" value={confirmPin} onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))} />
        <ErrorNotice message={error} />
      </div>
    </Modal>
  );
}

function AddBankModal({ open, onClose, onSaved }) {
  const api = useAuthedApi();
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function reset() { setBankName(""); setAccountNumber(""); setAccountName(""); setError(""); }

  async function save() {
    setError("");
    if (!bankName || accountNumber.length !== 10 || !accountName) {
      setError("Fill in all fields — account number must be 10 digits");
      return;
    }
    setSubmitting(true);
    try {
      // Using the bank name as a stand-in bank code here since this app
      // doesn't yet have a bank-code lookup — swap for a real bank list
      // (with codes) from your payment provider when you wire this up fully.
      await api.post("/users/me/bank-accounts", { bankName, bankCode: bankName.slice(0, 3).toUpperCase(), accountNumber, accountName });
      onSaved();
      onClose();
      reset();
    } catch (err) {
      setError(err.message || "Could not save bank account");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={() => { onClose(); reset(); }} title="Add bank account"
      footer={
        <div className="flex gap-3">
          <Button variant="outline" fullWidth onClick={onClose}>Cancel</Button>
          <Button variant="primary" fullWidth onClick={save} disabled={submitting}>
            {submitting ? "Saving…" : "Save account"}
          </Button>
        </div>
      }>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-[#0A1428]/80 mb-2">Bank</label>
          <select value={bankName} onChange={(e) => setBankName(e.target.value)}
            className="w-full px-4 py-3.5 rounded-xl border border-black/10 bg-white text-[#0A1428] focus:outline-none focus:ring-2 focus:ring-[#FF9F1C] text-sm">
            <option value="">Select your bank</option>
            {BANKS.map(b => <option key={b}>{b}</option>)}
          </select>
        </div>
        <Input label="Account number" icon={CreditCard} type="text" inputMode="numeric" maxLength={10} placeholder="10-digit account number" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ""))} />
        <Input label="Account name" icon={User} placeholder="As it appears on your bank statement" value={accountName} onChange={(e) => setAccountName(e.target.value)} />
        <ErrorNotice message={error} />
      </div>
    </Modal>
  );
}

function LogoutModal({ open, onClose }) {
  const { logout } = useAuth();
  return (
    <Modal open={open} onClose={onClose} title="Log out"
      footer={
        <div className="flex gap-3">
          <Button variant="outline" fullWidth onClick={onClose}>Cancel</Button>
          <Button variant="dark" fullWidth onClick={logout}>Yes, log out</Button>
        </div>
      }>
      <p className="text-sm text-[#0A1428]/60">Are you sure you want to log out? Your wallet and data will be safe.</p>
    </Modal>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <p className="text-xs font-bold text-[#0A1428]/40 uppercase tracking-widest px-1 mb-2">{title}</p>
      <Card padding="p-0" className="overflow-hidden divide-y divide-black/5">{children}</Card>
    </div>
  );
}

function Row({ icon: Icon, label, value, onClick, rightEl, fg = "#008751", bg = "#E8F5EE" }) {
  const content = (
    <div className={`flex items-center gap-3.5 px-5 py-4 w-full text-left ${onClick ? "hover:bg-black/[0.015] transition-colors cursor-pointer" : ""}`}>
      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: bg }}>
        <Icon size={16} style={{ color: fg }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#0A1428]">{label}</p>
        {value && <p className="text-xs text-[#0A1428]/45 mt-0.5 truncate">{value}</p>}
      </div>
      {rightEl || (onClick && <ChevronRight size={16} className="text-[#0A1428]/25 shrink-0" />)}
    </div>
  );
  return onClick ? <button onClick={onClick} className="w-full">{content}</button> : <div>{content}</div>;
}

const KYC_LABELS = { verified: "Verified", pending: "Pending", rejected: "Needs attention", not_started: "Not started" };
const KYC_TONE = { verified: "green", pending: "orange", rejected: "orange", not_started: "neutral" };

export default function ProfilePage() {
  const { user, updateUser, openKycModal } = useAuth();
  const api = useAuthedApi();

  const [modals, setModals] = useState({ name: false, phone: false, pin: false, bank: false, logout: false });
  const open = (k) => setModals(m => ({ ...m, [k]: true }));
  const close = (k) => setModals(m => ({ ...m, [k]: false }));
  const [pinMode, setPinMode] = useState("set");

  const [bankAccounts, setBankAccounts] = useState([]);
  const [notifs, setNotifs] = useState(user?.notificationPrefs || { push: true, sms: true, email: false });

  function loadBankAccounts() {
    api.get("/users/me/bank-accounts").then(({ data }) => setBankAccounts(data)).catch(() => {});
  }
  useEffect(loadBankAccounts, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function toggleNotif(key) {
    const next = { ...notifs, [key]: !notifs[key] };
    setNotifs(next);
    try {
      const { data } = await api.patch("/users/me/notifications", { [key]: next[key] });
      setNotifs(data);
    } catch {
      setNotifs(notifs); // revert on failure
    }
  }

  const initials = user?.fullName ? user.fullName.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase() : "?";
  const joined = user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-NG", { month: "long", year: "numeric" }) : "";

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 pt-6">
      <h1 className="text-xl md:text-2xl font-bold text-[#0A1428] mb-6">Profile & settings</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card padding="p-6">
            <div className="flex flex-col items-center gap-3">
              <div className="w-20 h-20 rounded-full bg-[#008751] flex items-center justify-center text-white text-2xl font-extrabold select-none">
                {initials}
              </div>
              <div className="text-center">
                <p className="font-extrabold text-[#0A1428] text-lg">{user?.fullName}</p>
                <p className="text-sm text-[#0A1428]/45 mt-0.5">Member since {joined}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={KYC_TONE[user?.kycStatus]}>KYC: {KYC_LABELS[user?.kycStatus] || "Not started"}</Badge>
                {user?.role === "merchant" && <Badge tone="orange">Merchant</Badge>}
                {user?.role === "pending_merchant" && <Badge tone="orange">Pending approval</Badge>}
              </div>
            </div>
          </Card>

          <div className="mt-5 hidden lg:block">
            <Card padding="p-0" className="overflow-hidden">
              <button onClick={() => open("logout")}
                className="w-full flex items-center gap-3.5 px-5 py-4 hover:bg-red-50 transition-colors">
                <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
                  <LogOut size={16} className="text-red-500" />
                </div>
                <span className="text-sm font-bold text-red-500">Log out</span>
              </button>
            </Card>
            <p className="text-center text-xs text-[#0A1428]/30 pt-4">VibePay v1.0.0 · Pay smooth.</p>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Section title="Personal information">
            <Row icon={User} label="Full name" value={user?.fullName} onClick={() => open("name")} />
            <Row icon={Mail} label="Email address" value={user?.email} />
            <Row icon={Phone} label="Phone number" value={user?.phone} onClick={() => open("phone")} />
          </Section>

          <Section title="Identity verification">
            <Row icon={Shield} label="KYC status" value={user?.kycStatus === "verified" ? "Your identity is verified" : "Verify to unlock funding & payments"}
              onClick={user?.kycStatus !== "verified" ? openKycModal : undefined} bg="#FFF1E0" fg="#FF9F1C"
              rightEl={<Badge tone={KYC_TONE[user?.kycStatus]}>{KYC_LABELS[user?.kycStatus] || "Not started"}</Badge>} />
          </Section>

          <Section title="Security">
            <Row icon={Lock} label="Transaction PIN" value={user?.hasPin ? "Change your 4-digit PIN" : "Set a 4-digit PIN"}
              onClick={() => { setPinMode(user?.hasPin ? "change" : "set"); open("pin"); }} bg="#FFF1E0" fg="#FF9F1C" />
          </Section>

          <Section title="Bank accounts">
            {bankAccounts.length === 0 && (
              <div className="px-5 py-4 text-sm text-[#0A1428]/40">No bank accounts saved yet.</div>
            )}
            {bankAccounts.map((a) => (
              <Row key={a.id} icon={CreditCard} label={a.bankName} value={a.accountNumber} />
            ))}
            <Row icon={CreditCard} label="Add bank account" onClick={() => open("bank")} bg="#F8F9FA" fg="#0A1428" />
          </Section>

          <Section title="Notifications">
            {[
              { key: "push", label: "Push notifications", value: "In-app alerts for transactions" },
              { key: "sms", label: "SMS alerts", value: "Text message for every transaction" },
              { key: "email", label: "Email updates", value: "Weekly summary and promotions" },
            ].map(({ key, label, value }) => (
              <Row key={key} icon={Bell} label={label} value={value}
                rightEl={<Toggle on={Boolean(notifs[key])} onToggle={() => toggleNotif(key)} />} />
            ))}
          </Section>

          {user?.role === "user" && (
            <Section title="Merchant">
              <Row icon={Store} label="Become a merchant" value="Sell bills & airtime, earn on every sale"
                onClick={() => window.location.href = "/merchant/apply"} bg="#FFF1E0" fg="#FF9F1C" />
            </Section>
          )}
          {user?.role === "pending_merchant" && (
            <Section title="Merchant">
              <Row icon={Store} label="Application under review" value="We'll notify you once approved"
                bg="#FFF1E0" fg="#FF9F1C" rightEl={<Badge tone="orange">Pending</Badge>} />
            </Section>
          )}
          {user?.role === "merchant" && (
            <Section title="Merchant">
              <Row icon={Store} label="Merchant dashboard" value="View sales, profit and payment links"
                onClick={() => window.location.href = "/merchant"} />
            </Section>
          )}

          <Section title="Support">
            <Row icon={HelpCircle} label="Help & support" value="FAQs and contact details" onClick={() => window.location.href = "/support"} />
            <Row icon={FileText} label="Terms & Privacy" onClick={() => window.location.href = "/terms"} />
          </Section>

          <div className="lg:hidden">
            <Card padding="p-0" className="overflow-hidden">
              <button onClick={() => open("logout")}
                className="w-full flex items-center gap-3.5 px-5 py-4 hover:bg-red-50 transition-colors">
                <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
                  <LogOut size={16} className="text-red-500" />
                </div>
                <span className="text-sm font-bold text-red-500">Log out</span>
              </button>
            </Card>
            <p className="text-center text-xs text-[#0A1428]/30 pt-4 pb-2">VibePay v1.0.0 · Pay smooth.</p>
          </div>
        </div>
      </div>

      <EditNameModal open={modals.name} onClose={() => close("name")} onSaved={updateUser} />
      <EditPhoneModal open={modals.phone} onClose={() => close("phone")} onSaved={updateUser} />
      <PinModal open={modals.pin} onClose={() => close("pin")} mode={pinMode} onSaved={() => updateUser({ hasPin: true })} />
      <AddBankModal open={modals.bank} onClose={() => close("bank")} onSaved={loadBankAccounts} />
      <LogoutModal open={modals.logout} onClose={() => close("logout")} />
    </div>
  );
}
