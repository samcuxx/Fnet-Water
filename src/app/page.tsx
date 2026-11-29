"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { ArrowRight, Sun, Moon, Minus, Plus } from "lucide-react";
import { LogoIcon } from "@/components/brand/Logo";

const STORY_STEPS = [
  {
    title: "Clean & Safe",
    text: "Every big bottle is cleaned, filtered, and sealed tight.",
    image: "/images/landing/water-partners-lineup.jpg",
  },
  {
    title: "Brought to You",
    text: "Our driver brings your water straight to your door.",
    image: "/images/landing/logistics-fleet.jpg",
  },
  {
    title: "Easy Swap",
    text: "Give us your empty bottle and get a fresh full one.",
    image: "/images/landing/dispenser-lifestyle.jpg",
  },
];

const PRODUCTS = [
  {
    name: "18.9L Water Refill",
    price: "GH₵ 25",
    unit: "each bottle",
    image: "/images/product/fnet-18l-bottle-pro.jpg",
    href: "/customer/order",
    cta: "Order Refill",
  },
  {
    name: "Hot & Cold Dispenser",
    price: "GH₵ 180",
    unit: "each month",
    image: "/images/product/fnet-smart-dispenser-pro.jpg",
    href: "/customer/dispenser",
    cta: "Get Dispenser",
  },
  {
    name: "Small Bottle Pack",
    price: "GH₵ 35",
    unit: "each pack",
    image: "/images/product/fnet-water-bottles-pack-pro.jpg",
    href: "/customer/order",
    cta: "Order Pack",
  },
];

const PRESETS = [
  { label: "Home", bottles: 4 },
  { label: "Office", bottles: 8 },
  { label: "Clinic", bottles: 15 },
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
    <div className="min-h-screen bg-[#F2F2F7] dark:bg-[#000000] text-[#1C1C1E] dark:text-white antialiased selection:bg-[#007AFF] selection:text-white overflow-x-hidden">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-[#1C1C1E]/85 backdrop-blur-2xl border-b border-black/[0.06] dark:border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div className="size-9 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center overflow-hidden shrink-0">
              <LogoIcon className="size-7" variant="default" />
            </div>
            <span className="text-[15.5px] font-extrabold tracking-tight truncate">
              F-Net Water Hub
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[13.5px] font-semibold text-[#8E8E93]">
            <a href="#story" className="hover:text-[#1C1C1E] dark:hover:text-white transition">
              How It Works
            </a>
            <a href="#products" className="hover:text-[#1C1C1E] dark:hover:text-white transition">
              Products
            </a>
            <a href="#plans" className="hover:text-[#1C1C1E] dark:hover:text-white transition">
              Plans
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label="Toggle theme"
              className="size-9 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center hover:opacity-80 transition cursor-pointer"
            >
              {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>

            <Link
              href="/login"
              className="px-4 py-2 rounded-full text-[13px] font-bold bg-[#F2F2F7] dark:bg-[#2C2C2E] hover:opacity-85 transition"
            >
              Sign In
            </Link>
            <Link
              href="/customer/order"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition"
            >
              Order Water
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-20 space-y-20">
        {/* Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-6 space-y-5"
          >
            <h1 className="text-[36px] sm:text-[48px] font-extrabold tracking-tight leading-[1.08]">
              Clean Water,{" "}
              <span className="text-[#007AFF] dark:text-[#0A84FF]">
                Brought to Your Door.
              </span>
            </h1>

            <p className="text-[16px] leading-relaxed text-[#636366] dark:text-[#AEAEB2] max-w-md">
              Order fresh water bottles, get a hot and cold dispenser, and see
              when your driver is coming.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/customer/order"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-[14px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition"
              >
                Order Water
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/customer/dispenser"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-[14px] font-bold bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.1] hover:opacity-85 transition"
              >
                Get a Dispenser
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="lg:col-span-6"
          >
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-3 border border-black/[0.04] dark:border-white/[0.08] shadow-[0_6px_28px_rgba(0,0,0,0.05)] dark:shadow-none">
              <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                <img
                  src="/images/landing/hero-commercial.jpg"
                  alt="F-Net Water Hub delivery"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </motion.div>
        </section>

        {/* Story */}
        <section id="story" className="space-y-6">
          <h2 className="text-[26px] sm:text-[32px] font-extrabold tracking-tight">
            How It Works
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {STORY_STEPS.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-3.5 border border-black/[0.04] dark:border-white/[0.08] space-y-3"
              >
                <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="px-1 pb-1 space-y-1">
                  <h3 className="text-[17px] font-extrabold">{item.title}</h3>
                  <p className="text-[13.5px] text-[#636366] dark:text-[#AEAEB2]">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Products */}
        <section id="products" className="space-y-6">
          <h2 className="text-[26px] sm:text-[32px] font-extrabold tracking-tight">
            Products
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {PRODUCTS.map((product) => (
              <div
                key={product.name}
                className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-3.5 border border-black/[0.04] dark:border-white/[0.08] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="px-1 space-y-1">
                    <h3 className="text-[17px] font-extrabold">{product.name}</h3>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[22px] font-extrabold text-[#007AFF] dark:text-[#0A84FF] tabular-nums">
                        {product.price}
                      </span>
                      <span className="text-[12.5px] text-[#8E8E93]">
                        {product.unit}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href={product.href}
                  className="w-full py-3 rounded-full text-center text-[13.5px] font-bold bg-[#F2F2F7] dark:bg-[#2C2C2E] hover:bg-[#007AFF] hover:text-white dark:hover:bg-[#0A84FF] transition"
                >
                  {product.cta}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Calculator & Dispenser Plans */}
        <section id="plans" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Supply Estimator */}
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 border border-black/[0.04] dark:border-white/[0.08] flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <h3 className="text-[22px] font-extrabold tracking-tight">
                How Much Water Do You Need?
              </h3>

              <div className="flex flex-wrap gap-2">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setWeeklyBottles(preset.bottles)}
                    className={`px-3.5 py-1.5 rounded-full text-[13px] font-bold transition cursor-pointer ${
                      weeklyBottles === preset.bottles
                        ? "bg-[#007AFF] dark:bg-[#0A84FF] text-white"
                        : "bg-[#F2F2F7] dark:bg-[#2C2C2E]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[13.5px] font-semibold text-[#8E8E93]">
                  Bottles each week
                </span>
                <div className="inline-flex items-center gap-2.5 p-1 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                  <button
                    type="button"
                    aria-label="Decrease weekly bottles"
                    onClick={() => setWeeklyBottles((b) => Math.max(1, b - 1))}
                    className="size-8 rounded-full bg-white dark:bg-[#1C1C1E] flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="w-8 text-center text-[15px] font-extrabold tabular-nums">
                    {weeklyBottles}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase weekly bottles"
                    onClick={() => setWeeklyBottles((b) => Math.min(100, b + 1))}
                    className="size-8 rounded-full bg-white dark:bg-[#1C1C1E] flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-4">
                <p className="text-[12px] font-semibold text-[#8E8E93]">
                  Bottles each month
                </p>
                <p className="text-[26px] font-extrabold tabular-nums mt-0.5">
                  {monthlyRefills}
                </p>
              </div>
              <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-4">
                <p className="text-[12px] font-semibold text-[#8E8E93]">
                  Cost each month
                </p>
                <p className="text-[26px] font-extrabold text-[#007AFF] dark:text-[#0A84FF] tabular-nums mt-0.5">
                  GH₵ {monthlyCost.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Dispenser Plan */}
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 border border-black/[0.04] dark:border-white/[0.08] flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h3 className="text-[22px] font-extrabold tracking-tight">
                  Dispenser Plan
                </h3>
                <div className="inline-flex p-1 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                  <button
                    type="button"
                    onClick={() => setPlanMode("MONTHLY")}
                    className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition cursor-pointer ${
                      planMode === "MONTHLY"
                        ? "bg-[#007AFF] dark:bg-[#0A84FF] text-white"
                        : "text-[#8E8E93]"
                    }`}
                  >
                    Pay Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlanMode("OUTRIGHT")}
                    className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition cursor-pointer ${
                      planMode === "OUTRIGHT"
                        ? "bg-[#007AFF] dark:bg-[#0A84FF] text-white"
                        : "text-[#8E8E93]"
                    }`}
                  >
                    Pay Once
                  </button>
                </div>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-[36px] font-extrabold tabular-nums">
                  {planMode === "MONTHLY" ? "GH₵ 180" : "GH₵ 1,650"}
                </span>
                <span className="text-[13.5px] font-semibold text-[#8E8E93]">
                  {planMode === "MONTHLY" ? "each month for 10 months" : "one-time payment"}
                </span>
              </div>

              <p className="text-[14px] text-[#636366] dark:text-[#AEAEB2]">
                Hot and cold water anytime. Free setup at your home or office.
              </p>
            </div>

            <Link
              href="/customer/dispenser"
              className="w-full py-3.5 rounded-full text-center text-[14px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition"
            >
              {planMode === "MONTHLY" ? "Choose Monthly Plan" : "Buy Now"}
            </Link>
          </div>
        </section>

        {/* Final CTA */}
        <section className="rounded-3xl bg-[#1C1C1E] text-white p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <h2 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight">
              Need Water Today?
            </h2>
            <p className="text-[14px] text-[#AEAEB2] mt-1">
              Create your free account and place your first order in seconds.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/register"
              className="px-6 py-3 rounded-full text-[14px] font-bold bg-[#0A84FF] text-white hover:opacity-90 transition"
            >
              Create Account
            </Link>
            <Link
              href="/login"
              className="px-6 py-3 rounded-full text-[14px] font-bold bg-white/10 text-white hover:bg-white/15 transition"
            >
              Sign In
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-black/[0.06] dark:border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[#8E8E93]">
          <div className="flex items-center gap-2">
            <LogoIcon className="size-6" variant="default" />
            <span className="font-bold text-[#1C1C1E] dark:text-white">
              F-Net Water Hub
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-semibold">
            <Link href="/customer/order" className="hover:text-[#1C1C1E] dark:hover:text-white">
              Order Water
            </Link>
            <Link href="/customer/dispenser" className="hover:text-[#1C1C1E] dark:hover:text-white">
              Dispensers
            </Link>
            <Link href="/login" className="hover:text-[#1C1C1E] dark:hover:text-white">
              Sign In
            </Link>
            <Link href="/register" className="hover:text-[#1C1C1E] dark:hover:text-white">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
