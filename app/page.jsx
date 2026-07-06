"use client";

import { Zap, Smartphone, Receipt, Users, ShieldCheck, ArrowRight, Wallet, QrCode, TrendingUp } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#0A1428]">
      <svg className="absolute inset-0 w-full h-full opacity-[0.15]" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
        <path d="M-100 500 C 200 350, 400 650, 700 450 S 1100 250, 1400 400" stroke="#FF9F1C" strokeWidth="2" fill="none" />
        <path d="M-100 580 C 200 430, 400 730, 700 530 S 1100 330, 1400 480" stroke="#008751" strokeWidth="2" fill="none" />
        <path d="M-100 420 C 200 270, 400 570, 700 370 S 1100 170, 1400 320" stroke="#FFFFFF" strokeWidth="1" fill="none" />
      </svg>
      <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-28 md:pt-28 md:pb-36">
        <div className="max-w-2xl">
          <Badge tone="orange" className="mb-6">Now live across Nigeria</Badge>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-[1.08] tracking-tight">
            Pay bills, buy airtime &amp; data —
            <span className="text-[#FF9F1C]"> earn as you sell.</span>
          </h1>
          <p className="mt-6 text-lg text-white/70 max-w-xl">
            One wallet for airtime, data, electricity and TV subscriptions. Resell at your
            own price and keep the difference, every single time.
          </p>
          <div className="mt-9 flex flex-col sm:flex-row gap-3">
            <a href="/signup"><Button variant="accent" size="lg" icon={ArrowRight}>Create your wallet</Button></a>
            <a href="#how-it-works">
              <Button variant="outline" size="lg" className="border-white/25 !text-white hover:!bg-white/5">
                See how it works
              </Button>
            </a>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-6 text-white/50 text-sm">
            <div className="flex items-center gap-2"><ShieldCheck size={16} className="text-[#008751]" /> Licensed payment partner</div>
            <div className="flex items-center gap-2"><Zap size={16} className="text-[#FF9F1C]" /> Instant delivery</div>
          </div>
        </div>
      </div>
    </section>
  );
}

const services = [
  { icon: Smartphone, name: "Airtime", desc: "MTN, Airtel, Glo, 9mobile — credited in seconds." },
  { icon: Zap, name: "Data", desc: "Every bundle size, every network, no markup surprises." },
  { icon: Receipt, name: "Electricity & TV", desc: "PHCN tokens, DStv, GOtv and more — one place." },
  { icon: Wallet, name: "Wallet top-up", desc: "Fund with your own dedicated bank account number." },
];

function Services() {
  return (
    <section id="services" className="bg-[#F8F9FA] py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-xl mb-14">
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#0A1428] tracking-tight">
            Everything you pay for monthly, in one app.
          </h2>
          <p className="mt-3 text-[#0A1428]/60">No queues, no agent fees. Just your wallet and the service you need.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {services.map((s) => (
            <Card key={s.name} hoverable>
              <div className="w-11 h-11 rounded-xl bg-[#E8F5EE] flex items-center justify-center mb-4">
                <s.icon size={20} className="text-[#008751]" />
              </div>
              <h3 className="font-bold text-[#0A1428]">{s.name}</h3>
              <p className="text-sm text-[#0A1428]/55 mt-1.5 leading-relaxed">{s.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function MerchantSplit() {
  return (
    <section id="merchants" className="bg-white py-24">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-14 items-center">
        <div>
          <span className="text-xs font-bold tracking-widest text-[#FF9F1C] uppercase">For merchants</span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#0A1428] tracking-tight mt-3">
            Turn your shop into a bill payment point.
          </h2>
          <p className="mt-4 text-[#0A1428]/60 leading-relaxed">
            Buy airtime, data and bills at wholesale rate inside VibePay, then sell to your
            customers at the price you choose. The spread is yours — we only take a small
            platform fee per transaction.
          </p>
          <ul className="mt-7 space-y-4">
            {[
              { icon: TrendingUp, text: "Track daily sales and profit — day, week or month" },
              { icon: QrCode, text: "Share a payment link or QR code, no POS terminal needed" },
              { icon: Wallet, text: "Withdraw earnings to any Nigerian bank account" },
            ].map((item) => (
              <li key={item.text} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#008751]/10 flex items-center justify-center shrink-0 mt-0.5">
                  <item.icon size={16} className="text-[#008751]" />
                </div>
                <span className="text-[#0A1428]/75 text-sm pt-1.5">{item.text}</span>
              </li>
            ))}
          </ul>
          <a href="/signup?merchant=true" className="inline-flex items-center gap-2 mt-8 text-[#008751] font-bold hover:gap-3 transition-all">
            Become a merchant <ArrowRight size={18} />
          </a>
        </div>
        <Card variant="dark" padding="p-7">
          <Card variant="green" padding="p-5" className="relative overflow-hidden">
            <svg className="absolute right-0 top-0 opacity-30" width="120" height="120" viewBox="0 0 120 120">
              <circle cx="100" cy="20" r="70" stroke="#FF9F1C" strokeWidth="1.5" fill="none" />
            </svg>
            <p className="text-white/70 text-xs font-medium">Today's sales</p>
            <p className="text-white text-2xl font-extrabold mt-1">₦185,200</p>
            <div className="flex justify-between items-end mt-4">
              <div>
                <p className="text-white/70 text-xs font-medium">Profit earned</p>
                <p className="text-[#FF9F1C] text-lg font-bold">₦12,800</p>
              </div>
              <Badge tone="dark">+18% vs yesterday</Badge>
            </div>
          </Card>
          <div className="mt-4 space-y-2.5">
            {[
              { name: "Airtime purchase", amount: "₦1,500" },
              { name: "Bill payment", amount: "₦5,000" },
              { name: "Data bundle", amount: "₦2,900" },
            ].map((t) => (
              <div key={t.name} className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3">
                <span className="text-white/80 text-sm">{t.name}</span>
                <span className="text-white font-semibold text-sm">{t.amount}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}

const steps = [
  { n: "01", title: "Create your wallet", desc: "Sign up with your phone number and get a dedicated account number instantly." },
  { n: "02", title: "Fund it", desc: "Transfer to your VibePay account number from any Nigerian bank. Reflects in seconds." },
  { n: "03", title: "Pay or sell", desc: "Buy bills for yourself, or turn on merchant mode and resell to your customers." },
];

function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-[#F8F9FA] py-24">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-extrabold text-[#0A1428] tracking-tight mb-14">How it works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((s, i) => (
            <div key={s.n} className="relative">
              <span className="text-5xl font-extrabold text-[#008751]/15">{s.n}</span>
              <h3 className="font-bold text-[#0A1428] text-lg mt-2">{s.title}</h3>
              <p className="text-sm text-[#0A1428]/55 mt-2 leading-relaxed">{s.desc}</p>
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-6 left-[calc(100%+1rem)] w-8 h-px bg-[#0A1428]/10" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ReferralBanner() {
  return (
    <section className="bg-[#0A1428] py-20">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#FF9F1C]/15 flex items-center justify-center shrink-0">
            <Users size={22} className="text-[#FF9F1C]" />
          </div>
          <div>
            <h3 className="text-white font-bold text-lg">Invite a friend, earn ₦500</h3>
            <p className="text-white/55 text-sm mt-1">Paid the moment they make their first transaction.</p>
          </div>
        </div>
        <a href="/signup">
          <Button className="!bg-white !text-[#0A1428] hover:!bg-white/90 shrink-0">Get your link</Button>
        </a>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans antialiased">
      <Navbar />
      <Hero />
      <Services />
      <MerchantSplit />
      <HowItWorks />
      <ReferralBanner />
      <Footer />
    </div>
  );
}
