"use client";

import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { api, setRefreshHandler } from "./api";

const AuthContext = createContext(null);
const ACCESS_KEY = "vibepay_access_token";
const REFRESH_KEY = "vibepay_refresh_token";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [kycModalOpen, setKycModalOpen] = useState(false);
  const router = useRouter();

  // Kept in a ref (not state) so api.js's refresh handler always calls the
  // latest version without re-registering on every render.
  const refreshSessionRef = useRef(null);

  const persistTokens = (access, refresh) => {
    window.localStorage.setItem(ACCESS_KEY, access);
    window.localStorage.setItem(REFRESH_KEY, refresh);
    setAccessToken(access);
  };

  const clearSession = useCallback(() => {
    window.localStorage.removeItem(ACCESS_KEY);
    window.localStorage.removeItem(REFRESH_KEY);
    setAccessToken(null);
    setUser(null);
  }, []);

  const refreshSession = useCallback(async () => {
    const refreshToken = window.localStorage.getItem(REFRESH_KEY);
    if (!refreshToken) return null;
    try {
      const { data } = await api.post("/auth/refresh", { refreshToken });
      persistTokens(data.accessToken, data.refreshToken);
      setUser(data.user);
      return data.accessToken;
    } catch {
      clearSession();
      return null;
    }
  }, [clearSession]);

  useEffect(() => {
    refreshSessionRef.current = refreshSession;
  }, [refreshSession]);

  useEffect(() => {
    setRefreshHandler(() => refreshSessionRef.current?.());
  }, []);

  // Restore session on first load.
  useEffect(() => {
    const storedAccess = window.localStorage.getItem(ACCESS_KEY);
    const storedRefresh = window.localStorage.getItem(REFRESH_KEY);
    if (!storedAccess || !storedRefresh) {
      setLoading(false);
      return;
    }
    setAccessToken(storedAccess);
    api
      .get("/auth/me", { token: storedAccess })
      .then(({ data }) => setUser(data))
      .catch(async () => {
        const newToken = await refreshSession();
        if (!newToken) clearSession();
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signup = useCallback(async (payload) => {
    const { data } = await api.post("/auth/signup", payload);
    return data; // { user } — phone not verified yet, no tokens issued
  }, []);

  const resendOtp = useCallback(async (destination, purpose = "signup") => {
    return api.post("/auth/otp/resend", { destination, purpose });
  }, []);

  const verifySignupOtp = useCallback(async (destination, code) => {
    const { data } = await api.post("/auth/otp/verify-signup", { destination, code });
    persistTokens(data.accessToken, data.refreshToken);
    setUser(data.user);
    return data.user;
  }, []);

  const login = useCallback(async (identifier, password) => {
    const { data } = await api.post("/auth/login", { identifier, password });
    persistTokens(data.accessToken, data.refreshToken);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = window.localStorage.getItem(REFRESH_KEY);
    try {
      await api.post("/auth/logout", { refreshToken });
    } catch {
      // best-effort — clear locally regardless
    }
    clearSession();
    router.replace("/login");
  }, [clearSession, router]);

  const forgotPassword = useCallback(async (identifier) => {
    const { data } = await api.post("/auth/password/forgot", { identifier });
    return data;
  }, []);

  const resetPassword = useCallback(async (destination, code, newPassword) => {
    const { data } = await api.post("/auth/password/reset", { destination, code, newPassword });
    return data;
  }, []);

  /** Merge partial updates into the current user (e.g. after KYC verifies, or profile edits). */
  const updateUser = useCallback((partial) => {
    setUser((prev) => (prev ? { ...prev, ...partial } : prev));
  }, []);

  const openKycModal = useCallback(() => setKycModalOpen(true), []);
  const closeKycModal = useCallback(() => setKycModalOpen(false), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        isAuthenticated: Boolean(user),
        signup,
        resendOtp,
        verifySignupOtp,
        login,
        logout,
        forgotPassword,
        resetPassword,
        updateUser,
        kycModalOpen,
        openKycModal,
        closeKycModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
