"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BarChart3, Activity, Banknote } from "lucide-react";

interface AgentVisualHubProps {
  customerCount: number;
  refillsCount: number;
  dispensersCount: number;
  needsRefillCount: number;
  commissionGHS: number;
}

export default function AgentVisualHub({
  customerCount,
  refillsCount,
  dispensersCount,
  needsRefillCount,
  commissionGHS,
}: AgentVisualHubProps) {
  const [chartTab, setChartTab] = useState<"numbers" | "split">("numbers");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const monthlyGoal = Math.max(50, Math.ceil((refillsCount + 10) / 25) * 25);
  const goalPct = Math.min(100, Math.round((refillsCount / monthlyGoal) * 100));

  const ringRadius = 40;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference * (1 - goalPct / 100);

  const maxMetric = Math.max(customerCount, dispensersCount, refillsCount, 10);
  const stockedCount = Math.max(0, customerCount - needsRefillCount);

  const bars = [
    { label: "Customers", value: customerCount },
    { label: "Stocked", value: stockedCount },
    { label: "Need Refill", value: needsRefillCount },
    { label: "Dispensers", value: dispensersCount },
    { label: "Refills", value: refillsCount },
  ];
  const maxBar = Math.max(1, ...bars.map((b) => b.value));
  const selectedBar = selectedIdx !== null ? bars[selectedIdx] : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left: Overview Ring & Metric Bars */}
      <Link
        href="/agent/customers"
        className="lg:col-span-5 bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.005] transition flex flex-col justify-between"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="size-[18px] text-[#007AFF] dark:text-[#0A84FF]" />
            <span className="text-[15px] font-bold tracking-tight text-[#007AFF] dark:text-[#0A84FF]">
              Overview
            </span>
          </div>
          <span className="text-[12px] font-semibold text-[#8E8E93]">
            Live count
          </span>
        </div>

        <div className="flex items-center gap-5 my-auto">
          <div className="relative size-24 shrink-0 flex items-center justify-center">
            <svg className="size-24 -rotate-90" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="agentRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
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
                stroke="url(#agentRingGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 0.85, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[20px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums">
                {refillsCount}
              </span>
              <span className="text-[10px] font-semibold text-[#8E8E93]">
                Refills
              </span>
            </div>
          </div>

          <div className="flex-1 space-y-2.5 min-w-0">
            <div>
              <div className="flex justify-between text-[12px] mb-1">
                <span className="font-semibold text-[#8E8E93]">Customers</span>
                <span className="font-bold text-[#1C1C1E] dark:text-white">
                  {customerCount}
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-[#5856D6] dark:bg-[#5E5CE6]"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${Math.max(10, Math.round((customerCount / maxMetric) * 100))}%`,
                  }}
                  transition={{ duration: 0.7 }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[12px] mb-1">
                <span className="font-semibold text-[#8E8E93]">Dispensers</span>
                <span className="font-bold text-[#1C1C1E] dark:text-white">
                  {dispensersCount}
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-[#30B0C7] dark:bg-[#64D2FF]"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${Math.max(10, Math.round((dispensersCount / maxMetric) * 100))}%`,
                  }}
                  transition={{ duration: 0.7 }}
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[12px] pt-0.5">
              <Banknote className="size-3.5 text-[#34C759]" />
              <span className="text-[#8E8E93]">
                Earned{" "}
                <strong className="text-[#34C759] dark:text-[#30D158]">
                  GH₵ {commissionGHS.toFixed(2)}
                </strong>
              </span>
            </div>
          </div>
        </div>
      </Link>

      {/* Right: Interactive Summary Bars & Customer Split */}
      <div className="lg:col-span-7 bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Activity className="size-[18px] text-[#30B0C7] dark:text-[#64D2FF]" />
            <span className="text-[15px] font-bold tracking-tight text-[#30B0C7] dark:text-[#64D2FF]">
              Summary
            </span>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]">
            <button
              type="button"
              onClick={() => {
                setSelectedIdx(null);
                setChartTab("numbers");
              }}
              className={`px-3.5 py-1 rounded-full text-[12px] font-bold transition cursor-pointer ${
                chartTab === "numbers"
                  ? "bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white shadow-sm"
                  : "text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white"
              }`}
            >
              Numbers
            </button>
            <button
              type="button"
              onClick={() => setChartTab("split")}
              className={`px-3.5 py-1 rounded-full text-[12px] font-bold transition cursor-pointer ${
                chartTab === "split"
                  ? "bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white shadow-sm"
                  : "text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white"
              }`}
            >
              Customer Split
            </button>
          </div>
        </div>

        {chartTab === "numbers" ? (
          <div>
            <div className="flex items-center justify-between text-[12px] text-[#8E8E93] mb-3">
              <span>
                {selectedBar
                  ? `${selectedBar.label}: ${selectedBar.value}`
                  : "Tap a bar to inspect"}
              </span>
              <span className="font-semibold text-[#1C1C1E] dark:text-white">
                {customerCount} total
              </span>
            </div>

            <div className="h-32 flex items-end justify-between gap-3 pt-2">
              {bars.map((b, idx) => {
                const isPeak = b.value === maxBar && maxBar > 0;
                const isSelected = selectedIdx === idx;
                const heightPct = Math.max(14, Math.round((b.value / maxBar) * 100));

                return (
                  <button
                    key={b.label}
                    type="button"
                    onClick={() =>
                      setSelectedIdx((prev) => (prev === idx ? null : idx))
                    }
                    className="flex-1 flex flex-col items-center gap-1.5 group cursor-pointer"
                  >
                    <span
                      className={`text-[11px] font-bold tabular-nums ${
                        isSelected || isPeak
                          ? "text-[#30B0C7] dark:text-[#64D2FF]"
                          : "text-[#8E8E93]"
                      }`}
                    >
                      {b.value}
                    </span>
                    <div className="w-full max-w-[28px] h-20 flex items-end justify-center">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${heightPct}%` }}
                        transition={{ duration: 0.55, delay: idx * 0.05 }}
                        className={`w-full rounded-xl transition-colors ${
                          isSelected || isPeak
                            ? "bg-[#30B0C7] dark:bg-[#64D2FF]"
                            : "bg-black/[0.08] dark:bg-white/[0.12] group-hover:bg-[#30B0C7]/60"
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[10.5px] font-semibold truncate max-w-full ${
                        isSelected || isPeak
                          ? "text-[#1C1C1E] dark:text-white"
                          : "text-[#8E8E93]"
                      }`}
                    >
                      {b.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="py-6 space-y-4">
            <div className="h-3.5 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden flex">
              <div className="h-full bg-[#007AFF] dark:bg-[#0A84FF]" style={{ width: "60%" }} />
              <div className="h-full bg-[#30B0C7] dark:bg-[#64D2FF]" style={{ width: "40%" }} />
            </div>
            <div className="flex items-center justify-around text-[13px] font-semibold">
              <span className="inline-flex items-center gap-2 text-[#1C1C1E] dark:text-white">
                <span className="size-2.5 rounded-full bg-[#007AFF]" />
                Home (60%)
              </span>
              <span className="inline-flex items-center gap-2 text-[#1C1C1E] dark:text-white">
                <span className="size-2.5 rounded-full bg-[#30B0C7]" />
                Business (40%)
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
