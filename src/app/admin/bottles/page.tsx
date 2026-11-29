"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import AppLayout from "@/components/layout/AppLayout";
import StatCard from "@/components/common/StatCard";
import Badge from "@/components/ui/badge/Badge";
import Input from "@/components/form/input/InputField";
import { SkeletonMetrics, SkeletonTable } from "@/components/ui/skeleton";
import { staggerContainer, fadeInUp, cardHoverMotion } from "@/lib/animations";
import type { BottleExchangeRecord } from "@/lib/dispatch-store";

export default function AdminBottlesPage() {
  const [exchanges, setExchanges] = useState<BottleExchangeRecord[]>([]);
  const [summary, setSummary] = useState({
    totalExchanges: 0,
    totalFilledDelivered: 0,
    totalEmptyCollected: 0,
    totalDamaged: 0,
    totalCashCollected: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/bottles");
      if (res.ok) {
        const d = await res.json();
        setExchanges(d.data || []);
        if (d.summary) setSummary(d.summary);
      }
    } catch (err) {
      console.error("Failed to load bottle exchanges:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = exchanges.filter((e) =>
    e.id.toLowerCase().includes(search.toLowerCase()) ||
    e.deliveryId.toLowerCase().includes(search.toLowerCase()) ||
    (e.customerNotes && e.customerNotes.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-100 dark:border-gray-800/80">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Bottle Exchanges &amp; Returns Log
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Audit log of empty bottle returns, filled deliveries, and damaged units recorded by van drivers.
            </p>
          </div>
        </div>

        {/* 4 Metric Cards */}
        {isLoading ? (
          <SkeletonMetrics count={4} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Bottles Delivered"
              value={summary.totalFilledDelivered}
              subtitle="Filled 18.9L bottles"
              c1="#4299e1"
              c2="#2b6cb0"
              icon={
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                </svg>
              }
            />
            <StatCard
              title="Empties Collected"
              value={summary.totalEmptyCollected}
              subtitle="Returned from customers"
              c1="#38b2ac"
              c2="#285e61"
              valueClassName="text-cyan-600 dark:text-cyan-400"
              icon={
                <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                </svg>
              }
            />
            <StatCard
              title="Damaged Bottles"
              value={summary.totalDamaged}
              subtitle="Cracked or decommissioned"
              c1="#ed8936"
              c2="#c05621"
              valueClassName="text-amber-600 dark:text-amber-400"
              icon={
                <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              }
            />
            <StatCard
              title="Cash Collected"
              value={`GH₵ ${summary.totalCashCollected.toFixed(2)}`}
              subtitle="Point-of-delivery cash"
              c1="#48bb78"
              c2="#2f855a"
              valueClassName="text-emerald-600 dark:text-emerald-400"
              icon={
                <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10.75 2.75a.75.75 0 00-1.5 0v1.087a4.5 4.5 0 00-2.42 1.343.75.75 0 101.06 1.06 3 3 0 012.86-.74v4.54a4.5 4.5 0 00-2.42 1.343.75.75 0 101.06 1.06 3 3 0 011.5-.477v1.134a.75.75 0 001.5 0v-1.087a4.5 4.5 0 002.42-1.343.75.75 0 10-1.06-1.06 3 3 0 01-2.86.74v-4.54a4.5 4.5 0 002.42-1.343.75.75 0 10-1.06-1.06 3 3 0 01-1.5.477V2.75z" />
                </svg>
              }
            />
          </div>
        )}

        {/* Table Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <Input
            type="text"
            placeholder="Search exchanges by record ID, stop, notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-72 text-xs"
          />
          <span className="text-xs text-gray-500">
            {filtered.length} exchange records
          </span>
        </div>

        {/* Table */}
        {isLoading ? (
          <SkeletonTable rows={5} columns={7} />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden rounded-xl border border-gray-100 dark:border-gray-800/80 bg-white dark:bg-gray-900/70 shadow-sm"
          >
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-gray-500 font-semibold bg-gray-50/50 dark:bg-gray-800/50">
                  <th className="py-3 px-4">Date &amp; Time</th>
                  <th className="py-3 px-4">Record ID</th>
                  <th className="py-3 px-4">Bottles Delivered</th>
                  <th className="py-3 px-4">Empties Returned</th>
                  <th className="py-3 px-4">Damaged</th>
                  <th className="py-3 px-4">Cash Collected</th>
                  <th className="py-3 px-4">Customer Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filtered.map((e) => (
                  <tr key={e.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="py-3 px-4 text-gray-500 font-mono text-[11px]">
                      {new Date(e.createdAt).toLocaleString("en-GB", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-gray-900 dark:text-white">
                      {e.id}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-gray-900 dark:text-white">
                        {e.filledDelivered} Bottles
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-cyan-600">
                        {e.emptyCollected} Empties
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {e.damagedCount > 0 ? (
                        <span className="font-bold text-amber-600">{e.damagedCount}</span>
                      ) : (
                        <span className="text-gray-400">0</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-bold text-gray-900 dark:text-white">
                      {e.cashCollected > 0 ? `GH₵ ${e.cashCollected.toFixed(2)}` : "-"}
                    </td>
                    <td className="py-3 px-4 text-gray-500 max-w-xs truncate">
                      {e.customerNotes || "Standard exchange signoff"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
