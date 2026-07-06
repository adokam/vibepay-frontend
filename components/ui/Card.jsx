"use client";

/**
 * Card — base surface for grouped content.
 * variants: "default" (white, light border) | "dark" (navy) | "green" (gradient brand card)
 */
const variants = {
  default: "bg-white border border-black/5 shadow-sm",
  dark: "bg-[#0A1428] text-white",
  green: "bg-gradient-to-br from-[#008751] to-[#00603a] text-white",
  flat: "bg-[#F8F9FA] border border-black/5",
};

export default function Card({
  children,
  variant = "default",
  hoverable = false,
  padding = "p-6",
  className = "",
  ...props
}) {
  return (
    <div
      className={[
        "rounded-2xl",
        variants[variant],
        padding,
        hoverable ? "hover:shadow-md hover:-translate-y-0.5 transition-all duration-150" : "",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-4">
      <div>
        <h3 className="font-bold text-[#0A1428] text-base">{title}</h3>
        {subtitle && <p className="text-sm text-[#0A1428]/50 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
