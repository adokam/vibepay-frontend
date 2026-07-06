"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import DesktopSidebar from "@/components/layout/DesktopSidebar";
import AppTopBar from "@/components/layout/AppTopBar";
import BottomNav from "@/components/layout/BottomNav";
import KycModal from "@/components/kyc/KycModal";
import { useAuth } from "@/lib/auth";

/**
 * Shared shell for every authenticated (logged-in) page.
 *
 * - Mobile/tablet: single column, fixed BottomNav, feels like the app it always was.
 * - Desktop: fixed left sidebar + top bar, so the product reads as a proper
 *   fintech dashboard instead of a mobile app stretched into a page.
 *
 * Also guards the whole group: redirects to /login if there's no session,
 * and mounts the single shared KycModal so any page can trigger it (see
 * lib/useAuthedApi.js — it opens automatically on a KYC_REQUIRED response).
 */
export default function AuthenticatedLayout({ children }) {
  const { loading, isAuthenticated, user, openKycModal } = useAuth();
  const router = useRouter();
  const promptedRef = useRef(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) router.replace("/login");
  }, [loading, isAuthenticated, router]);

  // Nudge unverified users toward KYC once per session (not on every
  // navigation — that would be annoying). They can always dismiss it with
  // "I'll do this later"; it also reopens automatically the moment they try
  // an action that actually requires it (see lib/useAuthedApi.js).
  useEffect(() => {
    if (!loading && isAuthenticated && user && user.kycStatus !== "verified" && !promptedRef.current) {
      promptedRef.current = true;
      const timer = setTimeout(() => openKycModal(), 600);
      return () => clearTimeout(timer);
    }
  }, [loading, isAuthenticated, user, openKycModal]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[#0A1428]/40 text-sm">
        Loading…
      </div>
    );
  }

  if (!isAuthenticated) return null; // redirecting

  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans antialiased">
      <DesktopSidebar />
      <div className="md:pl-64 flex flex-col min-h-screen">
        <AppTopBar />
        <main className="flex-1 pb-28 md:pb-12">{children}</main>
      </div>
      <BottomNav />
      <KycModal />
    </div>
  );
}
