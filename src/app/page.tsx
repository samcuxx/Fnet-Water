"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { ArrowRight, Sun, Moon, Minus, Plus, ArrowUpRight } from "lucide-react";
import { LogoIcon } from "@/components/brand/Logo";

const PRESETS = [
  { label: "Home", bottles: 4 },
  { label: "Office", bottles: 8 },
  { label: "Clinic", bottles: 15 },
];

const STEPS = [
  {
    num: "01",
    title: "Cleaned & Sealed",
    desc: "Every 18.9L bottle is washed, filtered, and sealed tight.",
  },
  {
    num: "02",
    title: "Brought to Your Door",
    desc: "Our driver brings your order straight to you on time.",
  },
  {
    num: "03",
    title: "Easy Bottle Swap",
    desc: "Hand over your empty bottle and take a fresh full one.",
  },
];

export default function LandingPage() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [weeklyBottles, setWeeklyBottles] = useState(4);
  const [planMode, setPlanMode] = useState<"MONTHLY" | "OUTRIGHT">("MONTHLY");

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";
  const monthlyRefills = weeklyBottles * 4;
  const monthlyCost = monthlyRefills * 25;

  return (
    <div className="min-h-screen bg-[#F2F2F7] dark:bg-[#000000] text-[#1C1C1E] dark:text-white antialiased selection:bg-[#007AFF] selection:text-white relative overflow-x-hidden">
      {/* Live Top Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden z-0"
      >
        <motion.div
          animate={{
            opacity: [0.65, 1, 0.65],
            scale: [1, 1.06, 1],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="mx-auto -mt-28 h-[380px] w-[760px] max-w-none rounded-full bg-gradient-to-b from-[#007AFF]/25 via-[#30B0C7]/15 to-transparent dark:from-[#0A84FF]/35 dark:via-[#64D2FF]/15 dark:to-transparent blur-3xl"
        />
      </div>

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#F2F2F7]/80 dark:bg-[#000000]/80 backdrop-blur-2xl border-b border-black/[0.06] dark:border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div className="size-8 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/[0.05] dark:border-white/[0.08] flex items-center justify-center overflow-hidden shrink-0">
              <LogoIcon className="size-6" variant="default" />
            </div>
            <span className="text-[15px] font-bold tracking-tight truncate">
              F-Net Water Hub
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[13.5px] font-medium text-[#636366] dark:text-[#8E8E93]">
            <a href="#products" className="hover:text-[#1C1C1E] dark:hover:text-white transition">
              Products
            </a>
            <a href="#how-it-works" className="hover:text-[#1C1C1E] dark:hover:text-white transition">
              How It Works
            </a>
            <a href="#plans" className="hover:text-[#1C1C1E] dark:hover:text-white transition">
              Plans
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label="Toggle theme"
              className="size-9 rounded-full bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center hover:opacity-80 transition cursor-pointer"
            >
              {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>

            <Link
              href="/login"
              className="px-3.5 py-2 text-[13.5px] font-semibold text-[#1C1C1E] dark:text-white hover:opacity-70 transition"
            >
              Sign In
            </Link>
            <Link
              href="/customer/order"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition"
            >
              Order Water
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-24 space-y-20 sm:space-y-28">
        {/* Editorial Hero */}
        <section className="space-y-10 sm:space-y-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="max-w-3xl mx-auto text-center space-y-5"
          >
            <h1 className="text-[40px] sm:text-[60px] font-extrabold tracking-[-0.03em] leading-[1.04]">
              Clean Water.{" "}
              <span className="text-[#007AFF] dark:text-[#0A84FF]">
                Delivered on Time.
              </span>
            </h1>

            <p className="text-[16px] sm:text-[18px] leading-relaxed text-[#636366] dark:text-[#AEAEB2] max-w-xl mx-auto">
              Fresh 18.9L water bottles and hot-and-cold dispensers for your home
              or workplace, tracked from one simple place.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/customer/order"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-[14.5px] font-semibold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition"
              >
                Order Water
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/customer/dispenser"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-[14.5px] font-semibold bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] hover:opacity-85 transition"
              >
                Get a Dispenser
              </Link>
            </div>
          </motion.div>

          {/* Wide Hero Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="rounded-[28px] overflow-hidden bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.06)] dark:shadow-none"
          >
            <div className="aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden">
              <img
                src="/images/landing/hero-commercial.jpg"
                alt="F-Net Water Hub delivery"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>
        </section>

        {/* Bento Product & Story Grid */}
        <section id="products" className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <h2 className="text-[28px] sm:text-[36px] font-extrabold tracking-[-0.02em]">
              Everything You Need
            </h2>
            <p className="text-[14.5px] text-[#636366] dark:text-[#AEAEB2]">
              Clear prices with zero hidden fees.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Large Primary Product Card (7 cols) */}
            <div className="lg:col-span-7 rounded-[28px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] overflow-hidden grid grid-cols-1 sm:grid-cols-2">
              <div className="p-7 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-2.5">
                  <p className="text-[12px] font-bold uppercase tracking-wider text-[#007AFF] dark:text-[#0A84FF]">
                    Refill
                  </p>
                  <h3 className="text-[24px] sm:text-[26px] font-extrabold tracking-tight">
                    18.9L Water Bottle
                  </h3>
                  <p className="text-[14px] leading-relaxed text-[#636366] dark:text-[#AEAEB2]">
                    Clean, sealed drinking water. Hand over your empty bottle
                    when our driver arrives.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[32px] font-extrabold tabular-nums">
                      GH₵ 25
                    </span>
                    <span className="text-[13px] text-[#8E8E93]">
                      each bottle
                    </span>
                  </div>
                  <Link
                    href="/customer/order"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-[13.5px] font-semibold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition"
                  >
                    Order Refill
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>

              <div className="h-64 sm:h-full bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                <img
                  src="/images/product/fnet-18l-bottle-pro.jpg"
                  alt="18.9L Water Bottle"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Secondary Vertical Dispenser Card (5 cols) */}
            <div className="lg:col-span-5 rounded-[28px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] overflow-hidden flex flex-col justify-between">
              <div className="p-7 sm:p-8 space-y-2">
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#30B0C7]">
                  Dispenser
                </p>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[22px] font-extrabold tracking-tight">
                    Hot &amp; Cold Dispenser
                  </h3>
                  <span className="text-[20px] font-extrabold text-[#007AFF] dark:text-[#0A84FF] tabular-nums shrink-0">
                    GH₵ 180/mo
                  </span>
                </div>
                <p className="text-[14px] text-[#636366] dark:text-[#AEAEB2]">
                  Pay each month or pay once, with free setup.
                </p>
              </div>

              <div className="relative h-56 sm:h-60 bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                <img
                  src="/images/product/fnet-smart-dispenser-pro.jpg"
                  alt="Hot and Cold Dispenser"
                  className="w-full h-full object-cover"
                />
                <Link
                  href="/customer/dispenser"
                  className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-[13px] font-semibold bg-white/95 dark:bg-[#1C1C1E]/95 backdrop-blur-md text-[#1C1C1E] dark:text-white shadow-sm hover:opacity-90 transition"
                >
                  Get Dispenser
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>

            {/* Compact Pack Card (5 cols) */}
            <div className="lg:col-span-5 rounded-[28px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] overflow-hidden grid grid-cols-5">
              <div className="col-span-3 p-6 sm:p-7 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-[12px] font-bold uppercase tracking-wider text-[#8E8E93]">
                    Case Pack
                  </p>
                  <h3 className="text-[20px] font-extrabold tracking-tight">
                    Small Bottle Pack
                  </h3>
                  <p className="text-[13.5px] text-[#636366] dark:text-[#AEAEB2]">
                    Sealed bottles for meetings and guests.
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2">
                  <span className="text-[22px] font-extrabold tabular-nums">
                    GH₵ 35
                  </span>
                  <Link
                    href="/customer/order"
                    className="px-4 py-2 rounded-full text-[13px] font-semibold bg-[#F2F2F7] dark:bg-[#2C2C2E] hover:bg-[#007AFF] hover:text-white dark:hover:bg-[#0A84FF] transition"
                  >
                    Order
                  </Link>
                </div>
              </div>
              <div className="col-span-2 bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                <img
                  src="/images/product/fnet-water-bottles-pack-pro.jpg"
                  alt="Small Bottle Pack"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Clean 3-Step Process Card (7 cols) */}
            <div
              id="how-it-works"
              className="lg:col-span-7 rounded-[28px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[20px] sm:text-[22px] font-extrabold tracking-tight">
                  How It Works
                </h3>
                <span className="text-[13px] font-medium text-[#8E8E93]">
                  3 simple steps
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
                {STEPS.map((step) => (
                  <div
                    key={step.num}
                    className="pt-3 border-t border-black/[0.07] dark:border-white/[0.09] space-y-1.5"
                  >
                    <span className="text-[12px] font-bold text-[#007AFF] dark:text-[#0A84FF] tabular-nums">
                      {step.num}
                    </span>
                    <h4 className="text-[15.5px] font-bold">{step.title}</h4>
                    <p className="text-[13px] leading-relaxed text-[#636366] dark:text-[#AEAEB2]">
                      {step.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Architectural Two-Pane Estimator & Plan Container */}
        <section
          id="plans"
          className="rounded-[28px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] overflow-hidden grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-black/[0.06] dark:divide-white/[0.08]"
        >
          {/* Left Pane: Water Cost Calculator */}
          <div className="p-7 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h3 className="text-[24px] font-extrabold tracking-tight">
                  How Much Water Do You Need?
                </h3>
                <p className="text-[14px] text-[#636366] dark:text-[#AEAEB2]">
                  Pick your space or set how many bottles you use each week.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex p-1 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setWeeklyBottles(preset.bottles)}
                      className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                        weeklyBottles === preset.bottles
                          ? "bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white shadow-sm"
                          : "text-[#636366] dark:text-[#8E8E93]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex items-center gap-2 p-1 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                  <button
                    type="button"
                    aria-label="Decrease weekly bottles"
                    onClick={() => setWeeklyBottles((b) => Math.max(1, b - 1))}
                    className="size-8 rounded-full bg-white dark:bg-[#1C1C1E] flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span className="px-2 text-[14px] font-bold tabular-nums">
                    {weeklyBottles}/wk
                  </span>
                  <button
                    type="button"
                    aria-label="Increase weekly bottles"
                    onClick={() => setWeeklyBottles((b) => Math.min(100, b + 1))}
                    className="size-8 rounded-full bg-white dark:bg-[#1C1C1E] flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-4 pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
              <div>
                <p className="text-[12.5px] font-medium text-[#8E8E93]">
                  Bottles each month
                </p>
                <p className="text-[28px] font-extrabold tabular-nums">
                  {monthlyRefills}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[12.5px] font-medium text-[#8E8E93]">
                  Cost each month
                </p>
                <p className="text-[28px] font-extrabold text-[#007AFF] dark:text-[#0A84FF] tabular-nums">
                  GH₵ {monthlyCost.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Right Pane: Dispenser Plan */}
          <div className="p-7 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h3 className="text-[24px] font-extrabold tracking-tight">
                  Dispenser Plan
                </h3>
                <div className="inline-flex p-1 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                  <button
                    type="button"
                    onClick={() => setPlanMode("MONTHLY")}
                    className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                      planMode === "MONTHLY"
                        ? "bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white shadow-sm"
                        : "text-[#636366] dark:text-[#8E8E93]"
                    }`}
                  >
                    Pay Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlanMode("OUTRIGHT")}
                    className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                      planMode === "OUTRIGHT"
                        ? "bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white shadow-sm"
                        : "text-[#636366] dark:text-[#8E8E93]"
                    }`}
                  >
                    Pay Once
                  </button>
                </div>
              </div>

              <div className="flex items-baseline gap-2.5">
                <span className="text-[40px] font-extrabold tracking-tight tabular-nums">
                  {planMode === "MONTHLY" ? "GH₵ 180" : "GH₵ 1,650"}
                </span>
                <span className="text-[14px] font-medium text-[#8E8E93]">
                  {planMode === "MONTHLY"
                    ? "each month for 10 months"
                    : "one-time payment"}
                </span>
              </div>

              <p className="text-[14px] leading-relaxed text-[#636366] dark:text-[#AEAEB2]">
                Hot and cold water anytime, with free setup at your home or
                office.
              </p>
            </div>

            <div>
              <Link
                href="/customer/dispenser"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-7 py-3.5 rounded-full text-[14px] font-semibold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition"
              >
                {planMode === "MONTHLY" ? "Choose Monthly Plan" : "Buy Now"}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Quiet Closing Call to Action */}
        <section className="text-center space-y-5 py-4">
          <h2 className="text-[30px] sm:text-[38px] font-extrabold tracking-[-0.02em]">
            Need Water Today?
          </h2>
          <p className="text-[15px] text-[#636366] dark:text-[#AEAEB2] max-w-md mx-auto">
            Create your free account and place your first order in seconds.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/register"
              className="px-7 py-3.5 rounded-full text-[14px] font-semibold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition"
            >
              Create Account
            </Link>
            <Link
              href="/login"
              className="px-7 py-3.5 rounded-full text-[14px] font-semibold bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] hover:opacity-85 transition"
            >
              Sign In
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-black/[0.06] dark:border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[#8E8E93]">
          <div className="flex items-center gap-2">
            <LogoIcon className="size-5" variant="default" />
            <span className="font-semibold text-[#1C1C1E] dark:text-white">
              F-Net Water Hub
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6 font-medium">
            <Link href="/customer/order" className="hover:text-[#1C1C1E] dark:hover:text-white transition">
              Order Water
            </Link>
            <Link href="/customer/dispenser" className="hover:text-[#1C1C1E] dark:hover:text-white transition">
              Dispensers
            </Link>
            <Link href="/login" className="hover:text-[#1C1C1E] dark:hover:text-white transition">
              Sign In
            </Link>
            <Link href="/register" className="hover:text-[#1C1C1E] dark:hover:text-white transition">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
