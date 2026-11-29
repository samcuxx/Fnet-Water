"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Droplets, AlertTriangle } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

interface ExchangeRecord {
  id: string;
  orderId?: string;
  driverName?: string;
  customerName?: string;
  filledDelivered: number;
  emptyCollected: number;
  damagedCount: number;
  cashCollected: number;
  timestamp?: string;
}

interface ExchangeSummary {
  totalExchanges: number;
  totalFilledDelivered: number;
  totalEmptyCollected: number;
  totalDamaged: number;
  totalCashCollected: number;
}

export default function AdminBottlesPage() {
  const [exchanges, setExchanges] = useState<ExchangeRecord[]>([]);
  const [summary, setSummary] = useState<ExchangeSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const loadExchanges = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/bottles", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (json?.success) {
        setExchanges(Array.isArray(json.data) ? json.data : []);
        setSummary(json.summary || null);
      }
    } catch {
      // keep existing
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExchanges();
  }, [loadExchanges]);

  const filled = summary?.totalFilledDelivered ?? 0;
  const empty = summary?.totalEmptyCollected ?? 0;
  const returnRate = filled > 0 ? Math.min(100, Math.round((empty / filled) * 100)) : 0;

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="Bottle Exchanges"
          subtitle="Field bottle return tracking"
          backHref="/admin/inventory"
        />

        {loading ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 h-[120px] animate-pulse flex flex-col justify-between">
            <div className="h-3.5 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="h-3 w-52 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
          </div>
        ) : (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                Empty Return Rate
              </span>
              <span className="text-[15px] font-bold text-[#30B0C7] tabular-nums">
                {returnRate}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${returnRate}%` }}
                transition={{ duration: 0.6 }}
                className="h-full bg-[#30B0C7] rounded-full"
              />
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#8E8E93]">
              <span>{filled} Filled Delivered</span>
              <span>{empty} Empty Collected</span>
              <span>{summary?.totalDamaged ?? 0} Damaged</span>
            </div>
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] animate-pulse">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="space-y-2">
                    <div className="h-4 w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="h-3 w-44 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                </div>
                <div className="h-6 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            ))}
          </div>
        ) : exchanges.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center">
            <RotateCcw className="w-8 h-8 text-[#8E8E93] mx-auto mb-2" />
            <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
              No bottle exchanges recorded yet
            </p>
          </div>
        ) : (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
            {exchanges.map((ex) => (
              <div
                key={ex.id}
                className="p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-[#30B0C7]/12 text-[#30B0C7] flex items-center justify-center shrink-0">
                    {ex.damagedCount > 0 ? (
                      <AlertTriangle className="w-5 h-5 text-[#FF9500]" />
                    ) : (
                      <Droplets className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                      {ex.customerName || `Order #${ex.orderId?.slice(-6) || ex.id.slice(-6)}`}
                    </p>
                    <p className="text-[12.5px] text-[#8E8E93] truncate">
                      {ex.driverName ? `Driver: ${ex.driverName} · ` : ""}
                      +{ex.filledDelivered} filled / -{ex.emptyCollected} empty
                    </p>
                  </div>
                </div>
                <span className="text-[13px] font-bold text-[#1C1C1E] dark:text-white tabular-nums shrink-0">
                  GHS {ex.cashCollected.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
