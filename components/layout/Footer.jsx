"use client";

import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-black/5 py-12">
      <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
        <Logo />
        <p className="text-sm text-[#0A1428]/45">© 2026 VibePay. Pay smooth.</p>
        <div className="flex gap-6 text-sm text-[#0A1428]/55">
          <a href="/terms" className="hover:text-[#0A1428]">Terms</a>
          <a href="/privacy" className="hover:text-[#0A1428]">Privacy</a>
          <a href="/support" className="hover:text-[#0A1428]">Support</a>
        </div>
      </div>
    </footer>
  );
}
