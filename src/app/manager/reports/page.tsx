"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download, TrendingUp, Truck, Droplets, Award } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import ManagerPageHeader from "@/components/manager/ManagerPageHeader";
import type { BusinessAnalyticsSummary, DateRangeFilter } from "@/lib/reports-store";

const RANGES: Array<{ id: DateRangeFilter; label: string }> = [
  { id: "TODAY", label: "Today" },
  { id: "7_DAYS", label: "7 Days" },
  { id: "30_DAYS", label: "30 Days" },
  { id: "ALL_TIME", label: "All Time" },
];

export default function ManagerReportsPage() {
  const [range, setRange] = useState<DateRangeFilter>("30_DAYS");
  const [analytics, setAnalytics] = useState<BusinessAnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);

  const loadReports = useCallback(async (selectedRange: DateRangeFilter) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reports/analytics?range=${selectedRange}`, {
        cache: "no-store",
      });
      const json = await res.json().catch(() => ({}));
      if (json?.success && json.analytics) {
        setAnalytics(json.analytics);
      }
    } catch {
      // keep existing
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports(range);
  }, [range, loadReports]);

  const handleExport = async (type: "SALES" | "DELIVERIES" | "INVENTORY") => {
    setExporting(type);
    try {
      const res = await fetch(`/api/reports/export?type=${type}&range=${range}`);
      if (!res.ok) return;
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `fnet-${type.toLowerCase()}-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } finally {
      setExporting(null);
    }
  };

  const dailyTrend = analytics?.revenue?.dailyTrend?.slice(-7) || [];
  const maxDaily = Math.max(...dailyTrend.map((d) => d.amount), 1);
  const successRate = Math.round(analytics?.deliveries?.successRatePercent ?? 0);
  const circulationRate = Math.round(analytics?.inventory?.circulationRatePercent ?? 0);

  return (
    <AppLayout role="MANAGER">
      <div className="space-y-5 pb-8">
        <ManagerPageHeader
          title="Reports"
          subtitle="Operations summary & exports"
          backHref="/manager"
        />

        {/* Range & Export Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {RANGES.map((r) => (
              <button
                key={r.id}
                onClick={() => setRange(r.id)}
                className={`px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors ${
                  range === r.id
                    ? "bg-[#0A84FF] text-white"
                    : "bg-white dark:bg-[#1C1C1E] text-[#8E8E93]"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {(["SALES", "DELIVERIES", "INVENTORY"] as const).map((type) => (
              <button
                key={type}
                type="button"
                disabled={exporting !== null}
                onClick={() => handleExport(type)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white dark:bg-[#1C1C1E] text-[12px] font-semibold text-[#1C1C1E] dark:text-white whitespace-nowrap active:scale-95 transition-transform disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 text-[#0A84FF]" />
                {exporting === type ? "Exporting..." : `${type.charAt(0) + type.slice(1).toLowerCase()} CSV`}
              </button>
            ))}
          </div>
        </div>

        {/* Live Visuals */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 animate-pulse">
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 min-h-[220px] flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="h-3 w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="h-7 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                </div>
                <div className="h-6 w-14 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
              <div className="grid grid-cols-7 gap-2 items-end h-[104px] mt-4">
                {[0.4, 0.7, 0.5, 0.85, 0.6, 0.9, 0.75].map((h, i) => (
                  <div key={i} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <div
                      className="w-full rounded-t-xl bg-[#F2F2F7] dark:bg-[#2C2C2E]"
                      style={{ height: `${h * 100}%` }}
                    />
                    <div className="h-2.5 w-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 min-h-[220px] flex flex-col justify-between">
              <div className="h-3 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="space-y-4 my-auto">
                {[0, 1].map((idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="h-3.5 w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                      <div className="h-3.5 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Revenue Trend */}
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 flex flex-col justify-between min-h-[220px]">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                    Revenue Trend
                  </span>
                  <p className="text-[28px] font-bold text-[#1C1C1E] dark:text-white tracking-tight tabular-nums mt-0.5">
                    GHS {(analytics?.revenue?.totalGrossGHS ?? 0).toLocaleString()}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#34C759]/12 text-[#34C759] text-[12px] font-semibold">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {analytics?.revenue?.growthPercent ?? 0}%
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#8E8E93] mt-2">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#0A84FF]" />
                  Water Products:{" "}
                  <strong className="text-[#1C1C1E] dark:text-white">
                    GHS {(analytics?.revenue?.waterSalesGHS ?? 0).toLocaleString()}
                  </strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#AF52DE]" />
                  Dispenser Plans:{" "}
                  <strong className="text-[#1C1C1E] dark:text-white">
                    GHS {(analytics?.revenue?.dispenserInstallmentsGHS ?? 0).toLocaleString()}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-7 gap-2 items-end h-[104px] mt-4">
                {(dailyTrend.length > 0
                  ? dailyTrend
                  : Array.from({ length: 7 }, (_, i) => ({
                      date: `D${i + 1}`,
                      amount: 0,
                      orderCount: 0,
                    }))
                ).map((d, idx) => {
                  const pct = Math.max(10, Math.round((d.amount / maxDaily) * 100));
                  return (
                    <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${pct}%` }}
                        transition={{ duration: 0.5, delay: idx * 0.04 }}
                        className="w-full rounded-t-xl bg-[#0A84FF]"
                      />
                      <span className="text-[10px] font-medium text-[#8E8E93] truncate max-w-full">
                        {d.date.slice(-5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Operations Efficiency */}
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 flex flex-col justify-between min-h-[220px]">
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                Operations Efficiency
              </span>

              <div className="space-y-4 my-auto">
                <div>
                  <div className="flex items-center justify-between text-[13px] mb-1.5">
                    <span className="flex items-center gap-1.5 font-medium text-[#1C1C1E] dark:text-white">
                      <Truck className="w-4 h-4 text-[#34C759]" />
                      Delivery Completion
                    </span>
                    <span className="font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                      {successRate}% ({analytics?.deliveries?.completedStops ?? 0}/
                      {analytics?.deliveries?.totalStops ?? 0})
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${successRate}%` }}
                      transition={{ duration: 0.6 }}
                      className="h-full bg-[#34C759] rounded-full"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[13px] mb-1.5">
                    <span className="flex items-center gap-1.5 font-medium text-[#1C1C1E] dark:text-white">
                      <Droplets className="w-4 h-4 text-[#30B0C7]" />
                      Bottle Circulation
                    </span>
                    <span className="font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                      {circulationRate}% ({analytics?.inventory?.withCustomers ?? 0} in field)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${circulationRate}%` }}
                      transition={{ duration: 0.6, delay: 0.08 }}
                      className="h-full bg-[#30B0C7] rounded-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Driver Leaderboard */}
        <section className="space-y-3">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93] px-1">
            Driver Performance
          </h2>
          {loading ? (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] animate-pulse">
              {[0, 1, 2].map((i) => (
                <div key={i} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0" />
                    <div className="space-y-2">
                      <div className="h-4 w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                      <div className="h-3 w-28 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    </div>
                  </div>
                  <div className="h-4 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                </div>
              ))}
            </div>
          ) : !analytics?.deliveries?.driverRankings?.length ? (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-8 text-center text-[14px] text-[#8E8E93]">
              No driver activity recorded for this range.
            </div>
          ) : (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {analytics.deliveries.driverRankings.slice(0, 5).map((drv) => (
                <div
                  key={drv.driverId}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-2xl bg-[#FF9500]/12 text-[#FF9500] flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                        {drv.driverName}
                      </p>
                      <p className="text-[12px] text-[#8E8E93]">
                        {drv.completedCount} completed · {Math.round(drv.successRate)}% rate
                      </p>
                    </div>
                  </div>
                  <span className="text-[14px] font-bold text-[#1C1C1E] dark:text-white tabular-nums shrink-0">
                    GHS {drv.cashCollectedGHS.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
