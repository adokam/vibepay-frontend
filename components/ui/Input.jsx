"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/**
 * Input — text field with optional left icon, error state, and password toggle.
 */
export default function Input({
  label,
  icon: Icon,
  error,
  type = "text",
  helperText,
  className = "",
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-semibold text-[#0A1428]/80 mb-2">{label}</label>
      )}
      <div className="relative">
        {Icon && (
          <Icon size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0A1428]/35" />
        )}
        <input
          type={resolvedType}
          className={[
            "w-full py-3.5 rounded-xl border bg-white text-[#0A1428] placeholder:text-[#0A1428]/30",
            "focus:outline-none focus:ring-2 focus:ring-[#FF9F1C] focus:border-transparent transition-all",
            Icon ? "pl-11" : "pl-4",
            isPassword ? "pr-11" : "pr-4",
            error ? "border-red-400" : "border-black/10",
          ].join(" ")}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#0A1428]/35 hover:text-[#0A1428]/60"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-500 mt-1.5">{error}</p>}
      {!error && helperText && <p className="text-xs text-[#0A1428]/40 mt-1.5">{helperText}</p>}
    </div>
  );
}
