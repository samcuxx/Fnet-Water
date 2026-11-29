import React from "react";
import { LogoIcon } from "@/components/brand/Logo";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

/**
 * Base primitive Skeleton component with smooth shimmer effect
 */
export function Skeleton({ className = "", ...props }: SkeletonProps) {
  return (
    <div
      className={`animate-shimmer bg-gray-100 dark:bg-gray-800/80 rounded-lg ${className}`}
      {...props}
    />
  );
}

/**
 * Operational KPI metrics skeleton matching StatCard & EcommerceMetrics (.stat-icon-3d)
 */
export function SkeletonMetrics({ count = 4 }: { count?: number }) {
  const gridCols =
    count === 3
      ? "grid-cols-1 md:grid-cols-3"
      : count === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";

  return (
    <div className={`grid ${gridCols} gap-6`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-7 w-28" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="w-12 h-12 rounded-[0.9rem] shrink-0" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Table skeleton matching FNet Water Hub data tables
 */
export function SkeletonTable({
  rows = 5,
  columns = 6,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60">
              {Array.from({ length: columns }).map((_, i) => (
                <th key={i} className="py-3 px-4">
                  <Skeleton className="h-3 w-20" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {Array.from({ length: rows }).map((_, r) => (
              <tr key={r}>
                {Array.from({ length: columns }).map((_, c) => (
                  <td key={c} className="py-3.5 px-4">
                    {c === 0 ? (
                      <Skeleton className="h-4 w-28" />
                    ) : c === 1 ? (
                      <div className="space-y-1.5">
                        <Skeleton className="h-3.5 w-24" />
                        <Skeleton className="h-2.5 w-16" />
                      </div>
                    ) : c === columns - 1 ? (
                      <div className="flex justify-end">
                        <Skeleton className="h-6 w-16" />
                      </div>
                    ) : (
                      <Skeleton className="h-3.5 w-16" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * Card skeleton with header and customizable content blocks
 */
export function SkeletonCard({
  lines = 4,
  className = "",
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div
      className={`p-6 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-4 ${className}`}
    >
      <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-48" />
        </div>
        <Skeleton className="w-9 h-9 rounded-lg" />
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton
            key={i}
            className={`h-4 ${i === lines - 1 ? "w-3/5" : i % 2 === 0 ? "w-full" : "w-4/5"
              }`}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Feed / List items skeleton (for delivery stops, addresses, or order history cards)
 */
export function SkeletonFeed({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="p-5 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Skeleton className="w-10 h-10 rounded-lg shrink-0" />
            <div className="space-y-1.5 flex-1 min-w-0">
              <Skeleton className="h-3.5 w-36" />
              <Skeleton className="h-2.5 w-48" />
            </div>
          </div>
          <div className="space-y-1.5 text-right shrink-0">
            <Skeleton className="h-4 w-16 ml-auto" />
            <Skeleton className="h-5 w-20 rounded-full ml-auto" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Tax Receipt & Order Invoice skeleton
 */
export function SkeletonReceipt() {
  return (
    <div className="p-6 sm:p-8 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <Skeleton className="w-10 h-10" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-48" />
          </div>
        </div>
        <div className="space-y-1.5 text-right">
          <Skeleton className="h-4 w-24 ml-auto" />
          <Skeleton className="h-3 w-28 ml-auto" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-gray-100 dark:border-gray-800">
        <div className="space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-3 w-56" />
        </div>
        <div className="space-y-2 sm:text-right">
          <Skeleton className="h-3 w-20 sm:ml-auto" />
          <Skeleton className="h-4 w-40 sm:ml-auto" />
          <Skeleton className="h-3 w-52 sm:ml-auto" />
        </div>
      </div>

      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-gray-800">
        <div className="w-56 space-y-2">
          <div className="flex justify-between">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="flex justify-between">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-5 w-24" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * IoT Smart Dispenser Telemetry skeleton
 */
export function SkeletonTelemetry() {
  return (
    <div className="space-y-6">
      <SkeletonMetrics count={4} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-4">
          <Skeleton className="h-4 w-40" />
          <div className="grid grid-cols-2 gap-4 pt-2">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
        </div>
        <div className="lg:col-span-5 p-6 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm flex flex-col items-center justify-center space-y-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="size-44 rounded-full" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>
    </div>
  );
}

/**
 * App shell during initial auth verification:
 * Static sidebar & header (no unnecessary skeleton shimmer on chrome),
 * with exact-size KPI & content skeletons in the main area.
 */
export function SkeletonAppShell() {
  return (
    <div className="min-h-screen w-full bg-[#F2F2F7] dark:bg-[#000000] text-[#1C1C1E] dark:text-white flex items-center justify-center relative overflow-hidden">


      <div className="relative z-10 flex flex-col items-center gap-5 px-6">
        <div className="size-20 rounded-[26px] bg-white dark:bg-[#1C1C1E] shadow-[0_8px_30px_rgba(0,0,0,0.06)] dark:shadow-none flex items-center justify-center animate-pulse">
          <LogoIcon className="size-12" />
        </div>

        <div className="flex flex-col items-center gap-2">
          <p className="text-[15px] font-bold tracking-tight text-[#1C1C1E] dark:text-white">
            FNet Water Hub
          </p>
          <div className="w-32 h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
            {/* <div className="h-full w-1/2 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] animate-[pulse_1.1s_ease-in-out_infinite]" /> */}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Skeleton;
