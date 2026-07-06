"use client";

import { useState, useEffect } from "react";
import { Copy, Check, Share2, Users, Gift } from "lucide-react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { useAuth } from "@/lib/auth";
import { useAuthedApi } from "@/lib/useAuthedApi";
import { formatNaira } from "@/lib/format";

function HowItWorksStrip() {
  const steps = [
    { icon: Share2, title: "Share your link", desc: "Send your unique link to friends and family." },
    { icon: Users, title: "They sign up", desc: "They create a VibePay account using your link." },
    { icon: Gift, title: "You both earn", desc: "You get ₦500 the moment they complete their first transaction." },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {steps.map((s) => (
        <div key={s.title} className="flex flex-col items-center text-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-[#E8F5EE] flex items-center justify-center">
            <s.icon size={18} className="text-[#008751]" />
          </div>
          <p className="text-xs font-bold text-[#0A1428]">{s.title}</p>
          <p className="text-[11px] text-[#0A1428]/45 leading-relaxed">{s.desc}</p>
        </div>
      ))}
    </div>
  );
}

export default function ReferralPage() {
  const { user } = useAuth();
  const api = useAuthedApi();
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState("my");
  const [summary, setSummary] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/referral"), api.get("/referral/leaderboard")])
      .then(([r, l]) => { setSummary(r.data); setLeaderboard(l.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const code = summary?.referralCode || user?.referralCode || "";
  const link = code ? `https://vibepay.ng/signup?ref=${code}` : "";

  function copy(text) {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function share() {
    if (navigator.share) {
      navigator.share({ title: "Join me on VibePay", url: link }).catch(() => {});
    } else {
      copy(link);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 pt-6">
      <h1 className="text-xl md:text-2xl font-bold text-[#0A1428] mb-6">Refer & earn</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-5">
          <Card variant="dark" padding="p-6" className="relative overflow-hidden">
            <svg className="absolute -right-4 -top-8 opacity-20" width="180" height="180" viewBox="0 0 180 180" fill="none">
              <path d="M0 110 C 40 70, 70 150, 110 100 S 160 40, 180 80" stroke="#FF9F1C" strokeWidth="2" fill="none" />
            </svg>
            <p className="text-white/60 text-sm font-medium">Total earned from referrals</p>
            <p className="text-4xl font-extrabold text-white mt-2">{formatNaira(summary?.totalEarned || 0)}</p>
            <div className="flex items-center gap-5 mt-4">
              <div>
                <p className="text-white/45 text-xs">Successful</p>
                <p className="text-white font-bold mt-0.5">{summary?.activeCount || 0} referrals</p>
              </div>
              <div>
                <p className="text-white/45 text-xs">Pending</p>
                <p className="text-[#FF9F1C] font-bold mt-0.5">{summary?.pendingCount || 0} referrals</p>
              </div>
            </div>
          </Card>

          <Card padding="p-5">
            <p className="text-xs font-semibold text-[#0A1428]/50 uppercase tracking-wide mb-4">Your referral details</p>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-[#0A1428]/50 mb-1.5">Referral code</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-[#F8F9FA] rounded-xl px-4 py-3 font-mono font-bold text-[#0A1428] text-sm border border-black/5">
                    {code || "—"}
                  </div>
                  <button
                    onClick={() => copy(code)}
                    className="w-11 h-11 rounded-xl border border-black/10 flex items-center justify-center text-[#0A1428]/50 hover:bg-black/[0.03] transition-colors shrink-0"
                    aria-label="Copy code"
                  >
                    {copied ? <Check size={16} className="text-[#008751]" /> : <Copy size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs text-[#0A1428]/50 mb-1.5">Referral link</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-[#F8F9FA] rounded-xl px-4 py-3 text-xs text-[#0A1428]/60 border border-black/5 overflow-hidden truncate">
                    {link || "—"}
                  </div>
                  <button
                    onClick={() => copy(link)}
                    className="w-11 h-11 rounded-xl border border-black/10 flex items-center justify-center text-[#0A1428]/50 hover:bg-black/[0.03] transition-colors shrink-0"
                    aria-label="Copy link"
                  >
                    {copied ? <Check size={16} className="text-[#008751]" /> : <Copy size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <Button variant="primary" fullWidth icon={Share2} iconPosition="left" className="mt-4" onClick={share}>
              Share your link
            </Button>
          </Card>

          <Card padding="p-5">
            <p className="text-xs font-semibold text-[#0A1428]/50 uppercase tracking-wide mb-4">How it works</p>
            <HowItWorksStrip />
            <div className="mt-4 bg-[#FFF1E0] rounded-xl px-4 py-3 flex items-center gap-3">
              <Gift size={16} className="text-[#FF9F1C] shrink-0" />
              <p className="text-xs text-[#0A1428]/70">
                You earn <span className="font-bold text-[#FF9F1C]">₦500</span> the moment someone you refer completes their first transaction.
              </p>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <div className="flex gap-1 bg-white rounded-xl p-1 border border-black/5 mb-4 max-w-sm">
            {["my", "board"].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${
                  tab === t ? "bg-[#008751] text-white shadow-sm" : "text-[#0A1428]/50 hover:text-[#0A1428]"
                }`}
              >
                {t === "my" ? "My referrals" : "Leaderboard"}
              </button>
            ))}
          </div>

          {loading && <p className="text-sm text-[#0A1428]/40 p-4">Loading…</p>}

          {!loading && tab === "my" && (
            <Card padding="p-0" className="overflow-hidden divide-y divide-black/5">
              {(!summary?.referrals || summary.referrals.length === 0) && (
                <p className="p-6 text-sm text-[#0A1428]/40">
                  No referrals yet — share your link above to start earning.
                </p>
              )}
              {summary?.referrals?.map((r) => (
                <div key={r.id} className="flex items-center gap-3.5 px-5 py-4">
                  <div className="w-10 h-10 rounded-full bg-[#E8F5EE] flex items-center justify-center shrink-0 text-sm font-extrabold text-[#008751]">
                    {r.referee?.fullName?.charAt(0) || "?"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#0A1428]">{r.referee?.fullName}</p>
                    <p className="text-xs text-[#0A1428]/45 mt-0.5">{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-sm font-bold ${r.status === "active" ? "text-[#008751]" : "text-[#0A1428]/40"}`}>
                      {r.status === "active" ? formatNaira(r.bonusAmount) : "—"}
                    </p>
                    <Badge tone={r.status === "active" ? "green" : "orange"} className="mt-1 text-[10px]">
                      {r.status === "active" ? "Paid" : "Pending"}
                    </Badge>
                  </div>
                </div>
              ))}
            </Card>
          )}

          {!loading && tab === "board" && (
            <Card padding="p-0" className="overflow-hidden divide-y divide-black/5">
              {leaderboard.length === 0 && <p className="p-6 text-sm text-[#0A1428]/40">No referral activity yet.</p>}
              {leaderboard.map((r) => {
                const isMe = r.userId === user?.id;
                return (
                  <div key={r.rank} className={`flex items-center gap-3.5 px-5 py-4 ${isMe ? "bg-[#E8F5EE]" : ""}`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                      r.rank === 1 ? "bg-[#FF9F1C] text-white"
                      : r.rank === 2 ? "bg-[#0A1428]/15 text-[#0A1428]"
                      : r.rank === 3 ? "bg-[#C07B39]/20 text-[#C07B39]"
                      : "bg-black/5 text-[#0A1428]/50"
                    }`}>
                      {r.rank}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold ${isMe ? "text-[#008751]" : "text-[#0A1428]"}`}>
                        {isMe ? "You" : r.name} {isMe && <span className="text-[10px] font-semibold text-[#008751]/60 ml-1">(you)</span>}
                      </p>
                      <p className="text-xs text-[#0A1428]/45 mt-0.5">{r.referrals} referrals</p>
                    </div>
                    <p className="text-sm font-bold text-[#0A1428] shrink-0">{formatNaira(r.earned)}</p>
                  </div>
                );
              })}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
