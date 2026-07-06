import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function LegalLayout({ title, updated, children }) {
  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans antialiased">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-14 md:py-20">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#0A1428]">{title}</h1>
        {updated && <p className="text-sm text-[#0A1428]/45 mt-2">Last updated: {updated}</p>}
        <div className="mt-8 space-y-8">{children}</div>
      </main>
      <Footer />
    </div>
  );
}
