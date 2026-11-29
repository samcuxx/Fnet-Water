"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Truck, Package, Cpu } from "lucide-react";

interface ManagerVisualHubProps {
  totalOrders: number;
  deliveredOrders: number;
  pendingOrders: number;
  enRouteOrders: number;
  activeDrivers: number;
  filledStock: number;
  emptyReturns: number;
  dispensersOnline: number;
}

export default function ManagerVisualHub({
  totalOrders,
  deliveredOrders,
  pendingOrders,
  enRouteOrders,
  activeDrivers,
  filledStock,
  emptyReturns,
  dispensersOnline,
}: ManagerVisualHubProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const donePct =
    totalOrders > 0
      ? Math.min(100, Math.round((deliveredOrders / totalOrders) * 100))
      : 0;

  const ringRadius = 40;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference * (1 - donePct / 100);

  const maxOrderMetric = Math.max(pendingOrders, enRouteOrders, activeDrivers, 5);

  const stockBars = [
    { label: "Filled", value: filledStock, color: "#0A84FF" },
    { label: "Empties", value: emptyReturns, color: "#30B0C7" },
    { label: "Pending", value: pendingOrders, color: "#FF9500" },
    { label: "En Route", value: enRouteOrders, color: "#34C759" },
    { label: "Dispensers", value: dispensersOnline, color: "#AF52DE" },
  ];
  const maxBar = Math.max(1, ...stockBars.map((b) => b.value));
  const selectedBar = selectedIdx !== null ? stockBars[selectedIdx] : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left: Delivery Progress Ring & Fleet Bars */}
      <Link
        href="/manager/deliveries"
        className="lg:col-span-5 bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.005] transition flex flex-col justify-between"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Truck className="size-[18px] text-[#34C759] dark:text-[#30D158]" />
            <span className="text-[15px] font-bold tracking-tight text-[#34C759] dark:text-[#30D158]">
              Deliveries
            </span>
          </div>
          <span className="text-[12px] font-semibold text-[#8E8E93]">
            {deliveredOrders} of {totalOrders} done
          </span>
        </div>

        <div className="flex items-center gap-5 my-auto">
          <div className="relative size-24 shrink-0 flex items-center justify-center">
            <svg className="size-24 -rotate-90" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="mgrRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#30D158" />
                  <stop offset="100%" stopColor="#0A84FF" />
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
                stroke="url(#mgrRingGrad)"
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
                {donePct}%
              </span>
              <span className="text-[10px] font-semibold text-[#8E8E93]">
                Done
              </span>
            </div>
          </div>

          <div className="flex-1 space-y-2.5 min-w-0">
            <div>
              <div className="flex justify-between text-[12px] mb-1">
                <span className="font-semibold text-[#8E8E93]">Pending</span>
                <span className="font-bold text-[#1C1C1E] dark:text-white">
                  {pendingOrders}
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-[#FF9500]"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${Math.max(10, Math.round((pendingOrders / maxOrderMetric) * 100))}%`,
                  }}
                  transition={{ duration: 0.7 }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[12px] mb-1">
                <span className="font-semibold text-[#8E8E93]">On the Way</span>
                <span className="font-bold text-[#1C1C1E] dark:text-white">
                  {enRouteOrders}
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-[#007AFF] dark:bg-[#0A84FF]"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${Math.max(10, Math.round((enRouteOrders / maxOrderMetric) * 100))}%`,
                  }}
                  transition={{ duration: 0.7 }}
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[12px] pt-0.5">
              <Cpu className="size-3.5 text-[#30B0C7]" />
              <span className="text-[#8E8E93]">
                <strong className="text-[#1C1C1E] dark:text-white">
                  {activeDrivers}
                </strong>{" "}
                drivers active
              </span>
            </div>
          </div>
        </div>
      </Link>

      {/* Right: Interactive Operations Overview Bars */}
      <div className="lg:col-span-7 bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Package className="size-[18px] text-[#30B0C7] dark:text-[#64D2FF]" />
            <span className="text-[15px] font-bold tracking-tight text-[#30B0C7] dark:text-[#64D2FF]">
              Operations Snapshot
            </span>
          </div>
          <span className="text-[12px] font-semibold text-[#8E8E93]">
            {selectedBar
              ? `${selectedBar.label}: ${selectedBar.value}`
              : "Tap a bar"}
          </span>
        </div>

        <div className="h-32 flex items-end justify-between gap-3 pt-2">
          {stockBars.map((b, idx) => {
            const isSelected = selectedIdx === idx;
            const isPeak = b.value === maxBar && maxBar > 0;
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
                      ? "text-[#007AFF] dark:text-[#0A84FF]"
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
                    style={{
                      backgroundColor: isSelected || isPeak ? b.color : undefined,
                    }}
                    className={`w-full rounded-xl transition-colors ${
                      isSelected || isPeak
                        ? ""
                        : "bg-black/[0.08] dark:bg-white/[0.12] group-hover:bg-[#007AFF]/50"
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
    </div>
  );
}
