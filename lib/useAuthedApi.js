"use client";

import { useCallback } from "react";
import { useAuth } from "./auth";
import { api } from "./api";

/**
 * Returns api.get/post/patch/delete pre-bound to the current access token,
 * so pages don't have to pass { token } on every single call. Also catches
 * the backend's 403 { code: "KYC_REQUIRED" } response and opens the shared
 * KYC modal automatically — any page that calls a money-moving endpoint
 * gets this behavior for free, without needing its own try/catch for it.
 */
export function useAuthedApi() {
  const { accessToken, openKycModal } = useAuth();

  const wrap = useCallback(
    (fn) =>
      async (...args) => {
        try {
          return await fn(...args);
        } catch (err) {
          if (err.details?.code === "KYC_REQUIRED") {
            openKycModal();
          }
          throw err;
        }
      },
    [openKycModal]
  );

  return {
    get: wrap((path, opts) => api.get(path, { ...opts, token: accessToken })),
    post: wrap((path, body, opts) => api.post(path, body, { ...opts, token: accessToken })),
    patch: wrap((path, body, opts) => api.patch(path, body, { ...opts, token: accessToken })),
    delete: wrap((path, opts) => api.delete(path, { ...opts, token: accessToken })),
  };
}
