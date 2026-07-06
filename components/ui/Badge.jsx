"use client";

/**
 * Badge — small status/label pill.
 * tones: "green" | "orange" | "neutral" | "dark"
 */
const tones = {
  green: "bg-[#E8F5EE] text-[#008751]",
  orange: "bg-[#FFF1E0] text-[#FF9F1C]",
  red: "bg-red-50 text-red-500",
  neutral: "bg-black/5 text-[#0A1428]/60",
  dark: "bg-white/10 text-white",
};

export default function Badge({ children, tone = "green", className = "" }) {
  return (
    <span
      className={[
        "inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full",
        tones[tone],
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}
