"use client";

import Logo from "./Logo";
import Button from "../ui/Button";

const navLinks = [
  { label: "Services", href: "#services" },
  { label: "Merchants", href: "#merchants" },
  { label: "How it works", href: "#how-it-works" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-[#F8F9FA]/90 backdrop-blur border-b border-black/5">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <a href="/"><Logo /></a>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#0A1428]/70">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-[#0A1428] transition-colors">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <a href="/login" className="text-sm font-semibold text-[#0A1428]/80 hover:text-[#0A1428] hidden sm:block">
            Log in
          </a>
          <a href="/signup">
            <Button size="sm">Create account</Button>
          </a>
        </div>
      </div>
    </header>
  );
}
