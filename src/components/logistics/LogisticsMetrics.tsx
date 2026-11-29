"use client";

import React, { useState, useEffect } from "react";
import Badge from "@/components/ui/badge/Badge";
import type { DeliveryStop } from "@/lib/dispatch-store";

export default function LogisticsMetrics() {
  const [stops, setStops] = useState<DeliveryStop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dispatch/orders")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.stops) {
          setStops(data.stops);
        }
      })
      .catch((err) => console.error("Metrics load err:", err))
      .finally(() => setLoading(false));
  }, []);

  const activeStops = stops.filter((s) => s.status !== "DELIVERED" && s.status !== "CANCELLED");
  const uniqueActiveVans = new Set(
    activeStops.filter((s) => s.vanNumber || s.driverName).map((s) => s.vanNumber || s.driverName)
  ).size;

  const deliveredStops = stops.filter((s) => s.status === "DELIVERED");
  const totalBottlesDelivered = deliveredStops.reduce((acc, s) => acc + (s.bottlesDelivering || 0), 0);
  const totalBottlesDisplay = 340 + totalBottlesDelivered;

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {/* Metric 1 */}
      <div className="rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Active Delivery Runs
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {loading ? "..." : `${activeStops.length} Orders`}
            </p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">
              {uniqueActiveVans > 0 ? `${uniqueActiveVans} Van${uniqueActiveVans > 1 ? "s" : ""} Active` : "Fleet Ready"}
            </p>
          </div>
          <span className="stat-icon-3d" style={{ "--c1": "#4299e1", "--c2": "#2b6cb0" } as React.CSSProperties}>
            <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
              <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
              <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
            </svg>
          </span>
        </div>
      </div>

      {/* Metric 2 */}
      <div className="rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              On-Time Dispatch
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              98.2%
            </p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">
              +2.4% vs last week
            </p>
          </div>
          <span className="stat-icon-3d" style={{ "--c1": "#48bb78", "--c2": "#2f855a" } as React.CSSProperties}>
            <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </span>
        </div>
      </div>

      {/* Metric 3 */}
      <div className="rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Bottles Exchanged
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {totalBottlesDisplay}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-1">
              {totalBottlesDisplay} Collected
            </p>
          </div>
          <span className="stat-icon-3d" style={{ "--c1": "#9f7aea", "--c2": "#6b46c1" } as React.CSSProperties}>
            <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
          </span>
        </div>
      </div>

      {/* Metric 4 */}
      <div className="rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Damaged Alerts
            </p>
            <p className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">
              2 Bottles
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-1">
              Quarantined
            </p>
          </div>
          <span className="stat-icon-3d" style={{ "--c1": "#f56565", "--c2": "#c53030" } as React.CSSProperties}>
            <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}