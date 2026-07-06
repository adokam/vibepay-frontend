"use client";

import { usePathname } from "next/navigation";
import { Home, Grid3x3, Wallet, Users, User } from "lucide-react";

const tabs = [
  { icon: Home, label: "Home", href: "/dashboard" },
  { icon: Grid3x3, label: "Services", href: "/services" },
  { icon: Wallet, label: "Wallet", href: "/wallet" },
  { icon: Users, label: "Referral", href: "/referral" },
  { icon: User, label: "Profile", href: "/profile" },
];

/**
 * BottomNav — fixed tab bar shown on mobile/tablet for logged-in pages.
 * Hidden on desktop (md+) where the DesktopSidebar takes over.
 * Active tab is derived from the current route; pass `active` to override.
 */
export default function BottomNav({ active }) {
  const pathname = usePathname();
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-black/5 pb-safe">
      <div className="flex items-center justify-around px-2 py-2">
        {tabs.map((t) => {
          const isActive = active ? t.label === active : pathname?.startsWith(t.href);
          return (
            <a
              key={t.label}
              href={t.href}
              className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-colors"
            >
              <t.icon
                size={21}
                className={isActive ? "text-[#008751]" : "text-[#0A1428]/35"}
                strokeWidth={isActive ? 2.4 : 2}
              />
              <span
                className={`text-[10px] font-semibold ${
                  isActive ? "text-[#008751]" : "text-[#0A1428]/35"
                }`}
              >
                {t.label}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
