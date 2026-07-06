"use client";

import { usePathname } from "next/navigation";
import { Home, Grid3x3, Wallet, Users, User, Store, HelpCircle } from "lucide-react";
import Logo from "./Logo";

const navItems = [
  { icon: Home, label: "Home", href: "/dashboard" },
  { icon: Grid3x3, label: "Services", href: "/services" },
  { icon: Wallet, label: "Wallet", href: "/wallet" },
  { icon: Users, label: "Referral", href: "/referral" },
  { icon: Store, label: "Merchant", href: "/merchant" },
  { icon: User, label: "Profile", href: "/profile" },
];

/**
 * DesktopSidebar — fixed left navigation for the authenticated dashboard shell.
 * Hidden below md, where BottomNav takes over.
 */
export default function DesktopSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 md:w-64 bg-white border-r border-black/5 z-30">
      <div className="h-16 flex items-center px-6 border-b border-black/5 shrink-0">
        <a href="/dashboard"><Logo size={28} /></a>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname?.startsWith(item.href);
          return (
            <a
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                isActive
                  ? "bg-[#E8F5EE] text-[#008751]"
                  : "text-[#0A1428]/55 hover:bg-black/[0.03] hover:text-[#0A1428]"
              }`}
            >
              <item.icon size={18} strokeWidth={isActive ? 2.4 : 2} />
              {item.label}
            </a>
          );
        })}
      </nav>

      <div className="px-3 pb-5 shrink-0">
        <a
          href="/support"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#0A1428]/45 hover:bg-black/[0.03] hover:text-[#0A1428]/70 transition-colors"
        >
          <HelpCircle size={18} />
          Help & support
        </a>
      </div>
    </aside>
  );
}
