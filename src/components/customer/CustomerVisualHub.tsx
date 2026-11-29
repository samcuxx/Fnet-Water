"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Droplets, Cpu, BarChart3 } from "lucide-react";

interface UsagePoint {
  label: string;
  bottles: number;
}

const DEFAULT_USAGE: UsagePoint[] = [
  { label: "Jun", bottles: 6 },
  { label: "Jul", bottles: 8 },
  { label: "Aug", bottles: 7 },
  { label: "Sep", bottles: 10 },
  { label: "Oct", bottles: 9 },
  { label: "Nov", bottles: 12 },
];

interface CustomerVisualHubProps {
  bottlesHeld: number;
  freeCredits: number;
  paidMonths: number;
  totalMonths: number;
  usage?: UsagePoint[];
}

export default function CustomerVisualHub({
  bottlesHeld,
  freeCredits,
  paidMonths,
  totalMonths,
  usage = DEFAULT_USAGE,
}: CustomerVisualHubProps) {
  const [tab, setTab] = useState<"usage" | "dispenser">("usage");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const maxBottles = Math.max(1, ...usage.map((u) => u.bottles));
  const avgBottles = (
    usage.reduce((acc, u) => acc + u.bottles, 0) / Math.max(1, usage.length)
  ).toFixed(1);

  const dispenserPct =
    totalMonths > 0 ? Math.min(100, Math.round((paidMonths / totalMonths) * 100)) : 0;

  const ringRadius = 42;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference * (1 - dispenserPct / 100);

  const selectedPoint = selectedIdx !== null ? usage[selectedIdx] : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left: Live Hydration & Credits Ring Card */}
      <div className="lg:col-span-5 bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Droplets className="size-[18px] text-[#007AFF] dark:text-[#0A84FF]" />
            <span className="text-[15px] font-bold tracking-tight text-[#007AFF] dark:text-[#0A84FF]">
              Water Status
            </span>
          </div>
          <Link
            href="/customer/referrals"
            className="text-[12px] font-semibold text-[#AF52DE] dark:text-[#BF5AF2] hover:opacity-80 transition"
          >
            {freeCredits} Free {freeCredits === 1 ? "Refill" : "Refills"}
          </Link>
        </div>

        <div className="flex items-center gap-5 my-auto">
          <div className="relative size-24 shrink-0 flex items-center justify-center">
            <svg className="size-24 -rotate-90" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="custWaterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0A84FF" />
                  <stop offset="100%" stopColor="#30B0C7" />
                </linearGradient>
              </defs>
              <circle
                cx="50"
                cy="50"
                r={ringRadius}
                stroke="currentColor"
                strokeWidth="10"
                fill="none"
                className="text-black/[0.06] dark:text-white/[0.08]"
              />
              <motion.circle
                cx="50"
                cy="50"
                r={ringRadius}
                stroke="url(#custWaterGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: circumference * 0.25 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[22px] font-extrabold tracking-tight text-[#1C1C1E] dark:text-white tabular-nums">
                {bottlesHeld}
              </span>
              <span className="text-[10.5px] font-semibold text-[#8E8E93]">
                Bottles
              </span>
            </div>
          </div>

          <div className="flex-1 space-y-3 min-w-0">
            <div>
              <div className="flex items-center justify-between text-[12px] mb-1">
                <span className="font-semibold text-[#8E8E93]">Empty Bottles</span>
                <span className="font-bold text-[#1C1C1E] dark:text-white">
                  {bottlesHeld} ready
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-[#007AFF] dark:bg-[#0A84FF]"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, Math.max(15, bottlesHeld * 18))}%` }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[12px] mb-1">
                <span className="font-semibold text-[#8E8E93]">Dispenser Plan</span>
                <span className="font-bold text-[#1C1C1E] dark:text-white">
                  {paidMonths}/{totalMonths} mo
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-[#FF9500] dark:bg-[#FF9F0A]"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(10, dispenserPct)}%` }}
                  transition={{ duration: 0.75, ease: "easeOut" }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Interactive Refill Usage & Dispenser Plan Card */}
      <div className="lg:col-span-7 bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            {tab === "usage" ? (
              <BarChart3 className="size-[18px] text-[#30B0C7] dark:text-[#64D2FF]" />
            ) : (
              <Cpu className="size-[18px] text-[#FF9500] dark:text-[#FF9F0A]" />
            )}
            <span
              className={`text-[15px] font-bold tracking-tight ${
                tab === "usage"
                  ? "text-[#30B0C7] dark:text-[#64D2FF]"
                  : "text-[#FF9500] dark:text-[#FF9F0A]"
              }`}
            >
              {tab === "usage" ? "Refill History" : "Dispenser Plan"}
            </span>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]">
            <button
              type="button"
              onClick={() => {
                setSelectedIdx(null);
                setTab("usage");
              }}
              className={`px-3.5 py-1 rounded-full text-[12px] font-bold transition cursor-pointer ${
                tab === "usage"
                  ? "bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white shadow-sm"
                  : "text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white"
              }`}
            >
              Refills
            </button>
            <button
              type="button"
              onClick={() => setTab("dispenser")}
              className={`px-3.5 py-1 rounded-full text-[12px] font-bold transition cursor-pointer ${
                tab === "dispenser"
                  ? "bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white shadow-sm"
                  : "text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white"
              }`}
            >
              Dispenser
            </button>
          </div>
        </div>

        {tab === "usage" ? (
          <div>
            <div className="flex items-center justify-between text-[12px] text-[#8E8E93] mb-3">
              <span>
                {selectedPoint
                  ? `${selectedPoint.label}: ${selectedPoint.bottles} bottles`
                  : "Tap a bar to inspect"}
              </span>
              <span className="font-semibold text-[#1C1C1E] dark:text-white">
                Avg {avgBottles} / mo
              </span>
            </div>

            <div className="h-32 flex items-end justify-between gap-3 pt-2">
              {usage.map((point, idx) => {
                const isPeak = point.bottles === maxBottles;
                const isSelected = selectedIdx === idx;
                const heightPct = Math.max(14, Math.round((point.bottles / maxBottles) * 100));

                return (
                  <button
                    key={point.label}
                    type="button"
                    onClick={() =>
                      setSelectedIdx((prev) => (prev === idx ? null : idx))
                    }
                    className="flex-1 flex flex-col items-center gap-1.5 group cursor-pointer"
                  >
                    <span
                      className={`text-[11px] font-bold tabular-nums transition ${
                        isSelected || isPeak
                          ? "text-[#30B0C7] dark:text-[#64D2FF]"
                          : "text-[#8E8E93]"
                      }`}
                    >
                      {point.bottles}
                    </span>
                    <div className="w-full max-w-[28px] h-20 flex items-end justify-center">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${heightPct}%` }}
                        transition={{ duration: 0.55, delay: idx * 0.05, ease: "easeOut" }}
                        className={`w-full rounded-xl transition-colors ${
                          isSelected
                            ? "bg-[#007AFF] dark:bg-[#0A84FF]"
                            : isPeak
                            ? "bg-[#30B0C7] dark:bg-[#64D2FF]"
                            : "bg-black/[0.08] dark:bg-white/[0.12] group-hover:bg-[#30B0C7]/60"
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[11px] font-semibold ${
                        isSelected || isPeak
                          ? "text-[#1C1C1E] dark:text-white"
                          : "text-[#8E8E93]"
                      }`}
                    >
                      {point.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-5 py-1">
            <div className="relative size-24 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-2 shrink-0 overflow-hidden">
              <Image
                src="/images/product/fnet-smart-dispenser.jpg"
                alt="Smart Dispenser"
                fill
                sizes="96px"
                className="object-contain p-1.5"
              />
            </div>

            <div className="flex-1 w-full space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-bold text-[#1C1C1E] dark:text-white">
                  {dispenserPct}% Paid Off
                </span>
                <span className="text-[12px] font-semibold text-[#FF9500] dark:text-[#FF9F0A]">
                  {paidMonths} of {totalMonths} months
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF9500] to-[#34C759]"
                  initial={{ width: 0 }}
                  animate={{ width: `${dispenserPct}%` }}
                  transition={{ duration: 0.75, ease: "easeOut" }}
                />
              </div>
              <div className="flex items-center justify-between text-[12px] text-[#8E8E93]">
                <span>Paid: GH₵ {(paidMonths * 200).toFixed(2)}</span>
                <span>Left: GH₵ {((totalMonths - paidMonths) * 200).toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
