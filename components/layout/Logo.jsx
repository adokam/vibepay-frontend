"use client";

export default function Logo({ size = 30, showText = true, textClassName = "text-[#0A1428]" }) {
  return (
    <div className="flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 30 30" fill="none">
        <rect width="30" height="30" rx="8" fill="#008751" />
        <path d="M8 9L15 21L22 9" stroke="#FF9F1C" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M14.2 14.5H17.4" stroke="#FF9F1C" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      {showText && (
        <span className={`font-extrabold tracking-tight ${textClassName}`} style={{ fontSize: size * 0.55 }}>
          VibePay
        </span>
      )}
    </div>
  );
}
