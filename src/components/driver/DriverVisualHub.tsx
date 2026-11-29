"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Truck, Droplets, CheckCircle2 } from "lucide-react";

interface DriverVisualHubProps {
  totalStops: number;
  completedStops: number;
  bottlesDelivered: number;
  emptyCollected: number;
}

export default function DriverVisualHub({
  totalStops,
  completedStops,
  bottlesDelivered,
  emptyCollected,
}: DriverVisualHubProps) {
  const stopPct =
    totalStops > 0
      ? Math.min(100, Math.round((completedStops / totalStops) * 100))
      : 0;

  const maxBottles = Math.max(bottlesDelivered, emptyCollected, 6);
  const deliveredPct = Math.max(8, Math.round((bottlesDelivered / maxBottles) * 100));
  const emptyPct = Math.max(8, Math.round((emptyCollected / maxBottles) * 100));

  const ringRadius = 40;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference * (1 - stopPct / 100);

  return (
    <Link
      href="/driver/summary"
      className="block bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.005] transition"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Truck className="size-[18px] text-[#007AFF] dark:text-[#0A84FF]" />
          <span className="text-[15px] font-bold tracking-tight text-[#007AFF] dark:text-[#0A84FF]">
            Today&apos;s Activity
          </span>
        </div>
        <span className="text-[12.5px] font-semibold text-[#8E8E93]">
          {completedStops} of {totalStops} stops done
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Animated SVG Stop Ring */}
        <div className="relative size-24 shrink-0 flex items-center justify-center">
          <svg className="size-24 -rotate-90" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="driverRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0A84FF" />
                <stop offset="100%" stopColor="#30D158" />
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
              stroke="url(#driverRingGrad)"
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
              {stopPct}%
            </span>
            <span className="text-[10px] font-semibold text-[#8E8E93]">
              Done
            </span>
          </div>
        </div>

        {/* Animated Bottle Bars */}
        <div className="flex-1 w-full space-y-3.5">
          <div>
            <div className="flex items-center justify-between text-[12.5px] mb-1">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#8E8E93]">
                <Droplets className="size-3.5 text-[#30B0C7]" />
                Bottles Delivered
              </span>
              <span className="font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                {bottlesDelivered}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-[#30B0C7] dark:bg-[#64D2FF]"
                initial={{ width: 0 }}
                animate={{ width: `${deliveredPct}%` }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-[12.5px] mb-1">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#8E8E93]">
                <CheckCircle2 className="size-3.5 text-[#34C759]" />
                Empties Collected
              </span>
              <span className="font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                {emptyCollected}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-[#34C759] dark:bg-[#30D158]"
                initial={{ width: 0 }}
                animate={{ width: `${emptyPct}%` }}
                transition={{ duration: 0.75, ease: "easeOut" }}
              />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
