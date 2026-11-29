"use client";

import React from "react";
import { motion } from "framer-motion";

export interface RingMetricChip {
  label: string;
  value: string | number;
  color: string;
}

interface CompactRingStripProps {
  title: string;
  subtitle?: string;
  percent: number;
  ringColor?: string;
  chips: RingMetricChip[];
  loading?: boolean;
}

export default function CompactRingStrip({
  title,
  subtitle,
  percent,
  ringColor = "#34C759",
  chips,
  loading = false,
}: CompactRingStripProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));
  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clamped / 100);

  if (loading) {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] px-4 py-3.5 flex items-center justify-between gap-4 animate-pulse">
        <div className="flex items-center gap-3.5">
          <div className="size-12 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-28 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="h-3 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-7 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
          <div className="h-7 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] hidden sm:block" />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-[0_2px_12px_rgba(0,0,0,0.025)] dark:shadow-none">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="relative size-12 shrink-0 flex items-center justify-center">
          <svg className="size-12 -rotate-90" viewBox="0 0 48 48">
            <circle
              cx="24"
              cy="24"
              r={radius}
              stroke="currentColor"
              strokeWidth="4.5"
              fill="none"
              className="text-black/[0.06] dark:text-white/[0.08]"
            />
            <motion.circle
              cx="24"
              cy="24"
              r={radius}
              stroke={ringColor}
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            />
          </svg>
          <span className="absolute text-[11px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums">
            {clamped}%
          </span>
        </div>

        <div className="min-w-0">
          <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white leading-tight truncate">
            {title}
          </p>
          {subtitle && (
            <p className="text-[12px] font-medium text-[#8E8E93] mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {chips.map((chip) => (
          <span
            key={chip.label}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[11.5px] font-semibold text-[#1C1C1E] dark:text-white tabular-nums"
          >
            <span
              className="size-2 rounded-full shrink-0"
              style={{ backgroundColor: chip.color }}
            />
            <span className="text-[#8E8E93] font-medium">{chip.label}</span>
            <span>{chip.value}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
