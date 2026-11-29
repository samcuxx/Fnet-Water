"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Truck, BarChart3, Users } from "lucide-react";

interface AdminVisualHubProps {
  totalOrders: number;
  deliveredOrders: number;
  pendingOrders: number;
  enRouteOrders: number;
  revenueGHS: number;
  filledStock: number;
  dispensersOnline: number;
  customerCount: number;
}

export default function AdminVisualHub({
  totalOrders,
  deliveredOrders,
  pendingOrders,
  enRouteOrders,
  revenueGHS,
  filledStock,
  dispensersOnline,
  customerCount,
}: AdminVisualHubProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const donePct =
    totalOrders > 0
      ? Math.min(100, Math.round((deliveredOrders / totalOrders) * 100))
      : 0;

  const ringRadius = 40;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference * (1 - donePct / 100);
  const maxOrderMetric = Math.max(pendingOrders, enRouteOrders, 5);

  const bars = [
    { label: "Orders", value: totalOrders, display: `${totalOrders}`, color: "#0A84FF" },
    { label: "Stock", value: filledStock, display: `${filledStock}`, color: "#30B0C7" },
    { label: "Customers", value: customerCount, display: `${customerCount}`, color: "#34C759" },
    { label: "Units", value: dispensersOnline, display: `${dispensersOnline}`, color: "#FF9500" },
    { label: "Pending", value: pendingOrders, display: `${pendingOrders}`, color: "#AF52DE" },
  ];

  const maxBar = Math.max(1, ...bars.map((b) => b.value));
  const selectedBar = selectedIdx !== null ? bars[selectedIdx] : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left: Delivery & Order Completion Ring */}
      <Link
        href="/admin/orders"
        className="lg:col-span-5 bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.005] transition flex flex-col justify-between"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Truck className="size-[18px] text-[#34C759] dark:text-[#30D158]" />
            <span className="text-[15px] font-bold tracking-tight text-[#34C759] dark:text-[#30D158]">
              Fulfillment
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
                <linearGradient id="admRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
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
                stroke="url(#admRingGrad)"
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
              <span className="text-[10px] font-semibold text-[#8E8E93]">Done</span>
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
                <span className="font-semibold text-[#8E8E93]">En Route</span>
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
              <Users className="size-3.5 text-[#30B0C7]" />
              <span className="text-[#8E8E93]">
                <strong className="text-[#1C1C1E] dark:text-white">
                  GHS {revenueGHS.toLocaleString()}
                </strong>{" "}
                revenue
              </span>
            </div>
          </div>
        </div>
      </Link>

      {/* Right: Interactive Business Snapshot */}
      <div className="lg:col-span-7 bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="size-[18px] text-[#007AFF] dark:text-[#0A84FF]" />
            <span className="text-[15px] font-bold tracking-tight text-[#007AFF] dark:text-[#0A84FF]">
              Business Snapshot
            </span>
          </div>
          <span className="text-[12px] font-semibold text-[#8E8E93] tabular-nums">
            {selectedBar
              ? `${selectedBar.label}: ${selectedBar.display}`
              : "Tap a bar to inspect"}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-3 items-end h-[116px]">
          {bars.map((bar, idx) => {
            const pct = Math.max(14, Math.round((bar.value / maxBar) * 100));
            const active = selectedIdx === idx;
            return (
              <button
                key={bar.label}
                type="button"
                onClick={() => setSelectedIdx(active ? null : idx)}
                className="flex flex-col items-center gap-1.5 h-full justify-end group cursor-pointer"
              >
                <span className="text-[11px] font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                  {bar.display}
                </span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${pct}%` }}
                  transition={{ duration: 0.6, delay: idx * 0.05 }}
                  style={{ backgroundColor: bar.color }}
                  className={`w-full rounded-t-xl transition-opacity ${
                    selectedIdx !== null && !active ? "opacity-45" : "opacity-100"
                  }`}
                />
                <span className="text-[11px] font-medium text-[#8E8E93] truncate max-w-full">
                  {bar.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
