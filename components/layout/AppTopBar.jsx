"use client";

import Logo from "./Logo";
import NotificationsBell from "./NotificationsBell";
import { useAuth } from "@/lib/auth";

/**
 * AppTopBar — sticky top bar for the authenticated shell.
 * Shows the logo on mobile (sidebar carries it on desktop), plus
 * real notifications and the signed-in user's avatar on every breakpoint.
 */
export default function AppTopBar() {
  const { user } = useAuth();
  const initials = user?.fullName
    ? user.fullName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-black/5">
      <div className="h-16 px-5 md:px-8 flex items-center justify-between">
        <div className="md:hidden">
          <Logo size={26} />
        </div>
        <div className="hidden md:block" />
        <div className="flex items-center gap-4 md:gap-5">
          <NotificationsBell />
          <a href="/profile" className="w-9 h-9 rounded-full bg-[#008751] flex items-center justify-center text-white text-xs font-extrabold border-2 border-[#008751]/20 shrink-0" aria-label="Profile">
            {initials}
          </a>
        </div>
      </div>
    </header>
  );
}
