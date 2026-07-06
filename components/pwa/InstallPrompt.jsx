"use client";

import { useState, useEffect } from "react";
import { Download, X } from "lucide-react";

const DISMISSED_KEY = "vibepay_install_dismissed";

/**
 * Shows a small "Install app" banner when the browser fires the
 * beforeinstallprompt event (Android/desktop Chrome/Edge). iOS Safari
 * doesn't fire this event — there's no way to trigger its install prompt
 * programmatically, so iOS users add via Share -> Add to Home Screen
 * (Safari does show your icon/name from manifest.json either way).
 */
export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function handler(e) {
      e.preventDefault();
      if (window.localStorage.getItem(DISMISSED_KEY)) return;
      setDeferredPrompt(e);
      setVisible(true);
    }
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  async function handleInstall() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setVisible(false);
  }

  function dismiss() {
    window.localStorage.setItem(DISMISSED_KEY, "1");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-80 z-50 animate-in">
      <div className="bg-[#0A1428] text-white rounded-2xl shadow-2xl px-5 py-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
          <Download size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold">Install VibePay</p>
          <p className="text-xs text-white/60 mt-0.5">Add to your home screen for faster access.</p>
        </div>
        <button onClick={handleInstall} className="text-xs font-bold bg-[#008751] px-3 py-2 rounded-lg shrink-0 hover:bg-[#00603a] transition-colors">
          Install
        </button>
        <button onClick={dismiss} className="text-white/40 hover:text-white shrink-0" aria-label="Dismiss">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
