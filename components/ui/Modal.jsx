"use client";

import { X } from "lucide-react";
import { useEffect } from "react";

/**
 * Modal — centered on desktop, bottom-sheet style on mobile (premium fintech pattern).
 */
export default function Modal({ open, onClose, title, children, footer }) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div
        className="absolute inset-0 bg-[#0A1428]/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-5 border-b border-black/5">
          <h2 className="font-bold text-[#0A1428] text-lg">{title}</h2>
          <button
            onClick={onClose}
            className="text-[#0A1428]/40 hover:text-[#0A1428] hover:bg-black/5 rounded-lg p-1.5 transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
        <div className="px-6 py-6 max-h-[70vh] overflow-y-auto">{children}</div>
        {footer && <div className="px-6 py-5 border-t border-black/5">{footer}</div>}
      </div>
    </div>
  );
}
