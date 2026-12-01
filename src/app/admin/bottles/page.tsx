"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RotateCcw, Droplets, AlertTriangle } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import CompactRingStrip from "@/components/ui/CompactRingStrip";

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

  const exchangePagination = usePagination(exchanges, 20);

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="Bottle Returns"
          subtitle="Track empty bottles brought back"
          backHref="/admin/inventory"
        />

        <CompactRingStrip
          title="Bottles Returned"
          subtitle={`${empty} of ${filled} bottles returned`}
          percent={returnRate}
          ringColor="#30B0C7"
          loading={loading}
          chips={[
            { label: "Delivered", value: filled, color: "#0A84FF" },
            { label: "Returned", value: empty, color: "#30B0C7" },
            { label: "Damaged", value: summary?.totalDamaged ?? 0, color: "#FF9500" },
          ]}
        />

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
          <div className="space-y-3">
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {exchangePagination.paginatedItems.map((ex) => (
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
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white break-words">
                      {ex.customerName || `Order #${ex.orderId?.slice(-6) || ex.id.slice(-6)}`}
                    </p>
                    <p className="text-[12.5px] text-[#8E8E93] break-words mt-0.5">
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
            <DataPagination
              page={exchangePagination.page}
              totalPages={exchangePagination.totalPages}
              totalItems={exchangePagination.totalItems}
              startItem={exchangePagination.startItem}
              endItem={exchangePagination.endItem}
              pageSize={exchangePagination.pageSize}
              onPageChange={exchangePagination.setPage}
              onPageSizeChange={exchangePagination.setPageSize}
              itemLabel="exchanges"
            />
          </div>
        )}
      </div>
    </AppLayout>
  );
}
