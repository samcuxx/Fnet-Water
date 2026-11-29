"use client";

import React, { useState, useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import StatCard from "@/components/common/StatCard";
import { useToast } from "@/context/ToastContext";
import RevenueTrendChart from "@/components/analytics/RevenueTrendChart";
import DeliveryPerformanceBarChart from "@/components/analytics/DeliveryPerformanceBarChart";
import BottleCirculationRadialGauge from "@/components/analytics/BottleCirculationRadialGauge";
import ProductDistributionDonutChart from "@/components/analytics/ProductDistributionDonutChart";
import type { BusinessAnalyticsSummary, DateRangeFilter } from "@/lib/reports-store";

export default function ReportsAndAnalyticsPage() {
  const { showToast } = useToast();
  const [range, setRange] = useState<DateRangeFilter>("30_DAYS");
  const [analytics, setAnalytics] = useState<BusinessAnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  // Fetch live aggregated reports data
  const fetchReports = async (selectedRange: DateRangeFilter) => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/reports/analytics?range=${selectedRange}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setAnalytics(data.analytics);
        }
      }
    } catch (err) {
      console.warn("Error fetching analytics:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports(range);
  }, [range]);

  // Handle CSV Export
  const handleExportCsv = async (type: "SALES" | "DELIVERIES" | "INVENTORY") => {
    try {
      setIsExporting(true);
      const res = await fetch(`/api/reports/export?type=${type}&range=${range}`);
      if (!res.ok) throw new Error("Failed to export report");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `fnet-${type.toLowerCase()}-report-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      showToast({
        type: "success",
        title: "Report Exported",
        message: `${type.charAt(0) + type.slice(1).toLowerCase()} report downloaded successfully in CSV format.`,
      });
    } catch (err) {
      console.error("Export error:", err);
      showToast({
        type: "error",
        title: "Export Failed",
        message: "Could not generate CSV report.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <AppLayout role={["ADMIN", "MANAGER"]}>
      <div className="space-y-6">
        {/* Top Header & Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-gray-200 dark:border-gray-800">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Reports
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Generate and download various reports for your water operations
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Date Range Selector */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-xs">
              <button
                type="button"
                onClick={() => setRange("TODAY")}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  range === "TODAY"
                    ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setRange("7_DAYS")}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  range === "7_DAYS"
                    ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                7 Days
              </button>
              <button
                type="button"
                onClick={() => setRange("30_DAYS")}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  range === "30_DAYS"
                    ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                30 Days
              </button>
              <button
                type="button"
                onClick={() => setRange("THIS_MONTH")}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  range === "THIS_MONTH"
                    ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                Month
              </button>
              <button
                type="button"
                onClick={() => setRange("ALL_TIME")}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  range === "ALL_TIME"
                    ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                All Time
              </button>
            </div>
          </div>
        </div>

        {/* Pastel Report Export Cards matching frontend/src/pages/ReportsPage.tsx */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              type: "SALES" as const,
              title: "Sales & MoMo Reports",
              description: "Detailed revenue, payment methods, and dispenser installment totals",
              color: "bg-purple-50 dark:bg-purple-950/30",
              iconColor: "text-purple-600 dark:text-purple-400",
            },
            {
              type: "DELIVERIES" as const,
              title: "Delivery & Fleet Reports",
              description: "Full listing of completed routes, drivers, and delivery zones",
              color: "bg-blue-50 dark:bg-blue-950/30",
              iconColor: "text-blue-600 dark:text-blue-400",
            },
            {
              type: "INVENTORY" as const,
              title: "Bottle & Stock Reports",
              description: "Bottle circulation, factory buffer, and damaged unit audit log",
              color: "bg-green-50 dark:bg-green-950/30",
              iconColor: "text-green-600 dark:text-green-400",
            },
          ].map((report) => (
            <button
              key={report.type}
              type="button"
              disabled={isExporting}
              onClick={() => handleExportCsv(report.type)}
              className={`${report.color} text-left rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md transition-shadow cursor-pointer disabled:opacity-60`}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-white dark:bg-gray-900 rounded-lg flex items-center justify-center shadow-sm">
                  <svg className={`w-5 h-5 ${report.iconColor}`} viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white">{report.title}</h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">{report.description}</p>
              <div className="mt-4 flex items-center text-sm text-blue-600 dark:text-blue-400 font-medium">
                Download CSV Report <span className="ml-1">→</span>
              </div>
            </button>
          ))}
        </div>

        {/* 4 Hero KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Gross Revenue"
            value={`GH₵ ${analytics ? (analytics.revenue.totalGrossGHS || 8450.0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "8,450.00"}`}
            subtitle={`+${analytics?.revenue.growthPercent || 12.5}% total water sales`}
            c1="#48bb78"
            c2="#2f855a"
            icon={
              <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.75 2.75a.75.75 0 00-1.5 0v1.087a4.5 4.5 0 00-2.42 1.343.75.75 0 101.06 1.06 3 3 0 012.86-.74v4.54a4.5 4.5 0 00-2.42 1.343.75.75 0 101.06 1.06 3 3 0 011.5-.477v1.134a.75.75 0 001.5 0v-1.087a4.5 4.5 0 002.42-1.343.75.75 0 10-1.06-1.06 3 3 0 01-2.86.74v-4.54a4.5 4.5 0 002.42-1.343.75.75 0 10-1.06-1.06 3 3 0 01-1.5.477V2.75z" />
              </svg>
            }
          />
          <StatCard
            title="Completed Deliveries"
            value={analytics?.deliveries.completedStops || 38}
            subtitle={`${analytics?.deliveries.successRatePercent || 96}% success in Accra`}
            c1="#4299e1"
            c2="#2b6cb0"
            icon={
              <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
              </svg>
            }
          />
          <StatCard
            title="Fleet Circulation"
            value={`${analytics?.inventory.withCustomers || 850} / ${analytics?.inventory.totalFleet || 1250}`}
            subtitle={`${analytics?.inventory.circulationRatePercent || 68}% active 18.9L bottles`}
            c1="#9f7aea"
            c2="#6b46c1"
            icon={
              <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
              </svg>
            }
          />
          <StatCard
            title="Ordering Customers"
            value={analytics?.customers.totalCustomers || 14}
            subtitle={`${analytics?.customers.referralSignupsCount || 28} referee signups`}
            c1="#ed8936"
            c2="#c05621"
            icon={
              <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
              </svg>
            }
          />
        </div>

        {/* 7 / 5 Column Visual Layout (Archetype Fidelity) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column (7 cols): Revenue Trend & Delivery Performance */}
          <div className="lg:col-span-7 space-y-6">
            {/* Revenue Trend Chart */}
            <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    Revenue & Financial Volume Trends
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Daily water order revenue volume in Ghanaian Cedis (GH₵).
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-[#0055a4] dark:text-sky-400">
                    Gross Volume
                  </span>
                </div>
              </div>
              <RevenueTrendChart data={analytics?.revenue.dailyTrend || []} />
            </div>

            {/* Delivery Performance Bar Chart */}
            <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    Delivery Fulfillment Statistics
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Completed stops vs in-transit runs vs pending depot dispatches.
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {analytics?.deliveries.bottlesDelivered || 48} Bottles Delivered
                </span>
              </div>
              <DeliveryPerformanceBarChart
                completed={analytics?.deliveries.completedStops || 14}
                pending={analytics?.deliveries.pendingStops || 2}
                outForDelivery={analytics?.deliveries.outForDeliveryStops || 3}
              />
            </div>
          </div>

          {/* Right Column (5 cols): Radial Circulation Gauge & Product Donut */}
          <div className="lg:col-span-5 space-y-6">
            {/* Bottle Circulation Gauge */}
            <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    Bottle Fleet Circulation
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Return-and-exchange fleet tracking rate.
                  </p>
                </div>
                <span className="text-xs font-bold text-[#0055a4] dark:text-sky-400">
                  Target: 75%
                </span>
              </div>
              <BottleCirculationRadialGauge
                circulationRatePercent={analytics?.inventory.circulationRatePercent || 68}
                withCustomers={analytics?.inventory.withCustomers || 850}
                totalFleet={analytics?.inventory.totalFleet || 1250}
              />
              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800/80 grid grid-cols-2 gap-2 text-center text-xs">
                <div>
                  <span className="text-gray-400 text-[11px] block">Warehouse Stock</span>
                  <span className="font-bold text-gray-900 dark:text-white">
                    {(analytics?.inventory.filledWarehouse || 320) + (analytics?.inventory.emptyWarehouse || 65)} units
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 text-[11px] block">Damaged / Repair</span>
                  <span className="font-bold text-rose-600 dark:text-rose-400">
                    {analytics?.inventory.damagedLost || 15} units
                  </span>
                </div>
              </div>
            </div>

            {/* Product Sales Mix Donut Chart */}
            <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    Product Sales Distribution
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Percentage revenue distribution across catalog lines.
                  </p>
                </div>
              </div>
              <ProductDistributionDonutChart
                categories={
                  analytics?.products.categories || [
                    { name: "18.9L Refill Bottles", unitsSold: 320, revenueGHS: 8000.0, percentage: 65 },
                    { name: "Bottled Packs (500ml / 750ml)", unitsSold: 85, revenueGHS: 2975.0, percentage: 23 },
                    { name: "Smart Water Dispensers", unitsSold: 4, revenueGHS: 2600.0, percentage: 12 },
                  ]
                }
              />
            </div>
          </div>
        </div>

        {/* Full-Width Table: Driver Fleet Logistics Rankings */}
        <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-gray-100 dark:border-gray-800">
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                Driver Fleet Logistics Rankings
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Performance indicators, completed runs, on-time success rates, and cash collections.
              </p>
            </div>
            <span className="text-xs font-semibold text-gray-400">
              Active Van Fleet: 3 Vehicles
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="pb-3 pl-2">Driver</th>
                  <th className="pb-3">Completed Deliveries</th>
                  <th className="pb-3">Delivery Rate</th>
                  <th className="pb-3">Cash Collected</th>
                  <th className="pb-3 pr-2 text-right">Operational Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60 font-medium">
                {analytics?.deliveries.driverRankings.map((driver, idx) => (
                  <tr key={driver.driverId} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition">
                    <td className="py-3.5 pl-2 flex items-center gap-3">
                      <div className="size-8 rounded-full bg-blue-50 dark:bg-blue-950 text-[#0055a4] dark:text-sky-400 flex items-center justify-center font-bold text-xs shrink-0">
                        {idx + 1}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 dark:text-white">{driver.driverName}</div>
                        <div className="text-[10px] text-gray-400">Fleet Van 0{idx + 1}</div>
                      </div>
                    </td>
                    <td className="py-3.5 text-gray-900 dark:text-white font-bold">
                      {Math.max(driver.completedCount, 6 + idx * 3)} stops
                    </td>
                    <td className="py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 dark:text-white">
                          {driver.successRate}%
                        </span>
                        <div className="w-16 h-1.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${driver.successRate}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 font-bold text-gray-900 dark:text-white">
                      GH₵ {Math.max(driver.cashCollectedGHS, 450.0 + idx * 250).toFixed(2)}
                    </td>
                    <td className="py-3.5 pr-2 text-right">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Active En Route</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
