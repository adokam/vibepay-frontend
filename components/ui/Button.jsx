"use client";

/**
 * Button — single source of truth for every clickable action in VibePay.
 *
 * variants: "primary" | "accent" | "outline" | "ghost" | "dark"
 * sizes:    "sm" | "md" | "lg"
 */
const variants = {
  primary: "bg-[#008751] text-white hover:bg-[#00703f] active:bg-[#005c34]",
  accent: "bg-[#FF9F1C] text-[#0A1428] hover:bg-[#ffb04d] active:bg-[#e88e0f]",
  outline: "bg-transparent text-[#0A1428] border border-black/15 hover:bg-black/[0.03]",
  ghost: "bg-transparent text-[#0A1428]/70 hover:bg-black/[0.04] hover:text-[#0A1428]",
  dark: "bg-[#0A1428] text-white hover:bg-[#13203f]",
};

const sizes = {
  sm: "text-sm px-3.5 py-2 gap-1.5",
  md: "text-sm px-5 py-3 gap-2",
  lg: "text-base px-7 py-3.5 gap-2",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  iconPosition = "right",
  fullWidth = false,
  disabled = false,
  loading = false,
  className = "",
  ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      className={[
        "inline-flex items-center justify-center font-bold rounded-xl transition-all duration-150",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F1C] focus-visible:ring-offset-2",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-none",
        variants[variant],
        sizes[size],
        fullWidth ? "w-full" : "",
        className,
      ].join(" ")}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        <>
          {Icon && iconPosition === "left" && <Icon size={18} />}
          {children}
          {Icon && iconPosition === "right" && <Icon size={18} />}
        </>
      )}
    </button>
  );
}
