"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Bell, Wallet, ShieldCheck, Store, Gift, Receipt, CheckCheck } from "lucide-react";
import { useAuthedApi } from "@/lib/useAuthedApi";

const ICONS = {
  transaction: Wallet,
  kyc: ShieldCheck,
  merchant: Store,
  referral: Gift,
  general: Receipt,
};

function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateString).toLocaleDateString();
}

export default function NotificationsBell() {
  const api = useAuthedApi();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);

  const loadUnreadCount = useCallback(() => {
    api.get("/notifications/unread-count").then(({ data }) => setUnreadCount(data.count)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadUnreadCount();
    const interval = setInterval(loadUnreadCount, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, [loadUnreadCount]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function toggleOpen() {
    const next = !open;
    setOpen(next);
    if (next) {
      setLoading(true);
      api.get("/notifications", { params: { limit: 15 } })
        .then(({ data, meta }) => { setItems(data); setUnreadCount(meta?.unreadCount || 0); })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }

  async function markRead(id) {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, readAt: n.readAt || new Date().toISOString() } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
    api.patch(`/notifications/${id}/read`, {}).catch(() => {});
  }

  async function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() })));
    setUnreadCount(0);
    api.post("/notifications/read-all", {}).catch(() => {});
  }

  return (
    <div className="relative" ref={panelRef}>
      <button onClick={toggleOpen} className="relative text-[#0A1428]/60 hover:text-[#0A1428]" aria-label="Notifications">
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#FF9F1C]" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-black/5 overflow-hidden z-50 animate-in">
          <div className="flex items-center justify-between px-5 py-4 border-b border-black/5">
            <h3 className="font-bold text-[#0A1428] text-sm">Notifications</h3>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="flex items-center gap-1 text-xs font-semibold text-[#008751] hover:underline">
                <CheckCheck size={13} /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-black/5">
            {loading && <p className="px-5 py-6 text-sm text-[#0A1428]/40 text-center">Loading…</p>}
            {!loading && items.length === 0 && (
              <p className="px-5 py-8 text-sm text-[#0A1428]/40 text-center">You're all caught up.</p>
            )}
            {items.map((n) => {
              const Icon = ICONS[n.type] || Receipt;
              const isUnread = !n.readAt;
              return (
                <button
                  key={n.id}
                  onClick={() => markRead(n.id)}
                  className={`w-full flex items-start gap-3 px-5 py-3.5 text-left hover:bg-black/[0.015] transition-colors ${isUnread ? "bg-[#E8F5EE]/40" : ""}`}
                >
                  <div className="w-9 h-9 rounded-xl bg-[#E8F5EE] flex items-center justify-center shrink-0">
                    <Icon size={16} className="text-[#008751]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${isUnread ? "font-bold" : "font-semibold"} text-[#0A1428]`}>{n.title}</p>
                    <p className="text-xs text-[#0A1428]/50 mt-0.5 line-clamp-2">{n.body}</p>
                    <p className="text-[11px] text-[#0A1428]/35 mt-1">{timeAgo(n.createdAt)}</p>
                  </div>
                  {isUnread && <span className="w-2 h-2 rounded-full bg-[#FF9F1C] shrink-0 mt-1.5" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
