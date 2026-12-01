"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Banknote, CheckCircle2, Droplets } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import DriverPageHeader from "@/components/driver/DriverPageHeader";
import DriverVisualHub from "@/components/driver/DriverVisualHub";
import type { DeliveryStop } from "@/lib/dispatch-store";

export default function DriverSummaryPage() {
  const [stops, setStops] = useState<DeliveryStop[]>([]);
  const [remittedTotal, setRemittedTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadStops = useCallback(async () => {
    try {
      const [res, walletRes] = await Promise.all([
        fetch("/api/driver/stops", { cache: "no-store" }),
        fetch("/api/driver/wallet", { cache: "no-store" }),
      ]);
      const data = await res.json();
      if (data.success && data.stops) {
        setStops(data.stops);
      }
      const walletData = await walletRes.json().catch(() => null);
      if (walletData?.success && walletData.wallet) {
        setRemittedTotal(Number(walletData.wallet.totalRemittedGHS ?? 0));
      }
    } catch (err) {
      console.error("Failed to load shift summary:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStops();
    const timer = setInterval(loadStops, 6000);
    const onFocus = () => loadStops();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadStops]);

  const completedStops = stops.filter((s) => s.status === "DELIVERED");
  const bottlesDelivered = completedStops.reduce(
    (acc, s) => acc + s.bottlesDelivering,
    0
  );
  const emptyCollected = completedStops.reduce(
    (acc, s) => acc + (s.expectedEmpty ?? 0),
    0
  );
  const grossCash = completedStops
    .filter((s) => s.paymentMethod === "CASH_ON_DELIVERY")
    .reduce((acc, s) => acc + s.amount, 0);
  const cashCollected = Math.max(0, grossCash - remittedTotal);

  const deliveryPagination = usePagination(completedStops, 20);

  return (
    <AppLayout role="DRIVER">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <DriverPageHeader
          title="Shift Summary"
          subtitle="Today's cash, bottles & completed stops"
          backHref="/driver"
        />

        {/* Editorial Cash Hero directly on canvas */}
        {loading ? (
          <div className="pt-1 space-y-2 animate-pulse">
            <div className="h-3 w-28 rounded-full bg-black/[0.08] dark:bg-white/[0.1]" />
            <div className="h-9 w-44 rounded-2xl bg-black/[0.08] dark:bg-white/[0.1]" />
          </div>
        ) : (
          <div className="pt-1">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#8E8E93] mb-1">
              CASH COLLECTED
            </p>
            <p className="text-[36px] font-extrabold tracking-tight text-[#1C1C1E] dark:text-white tabular-nums">
              GH₵ {cashCollected.toFixed(2)}
            </p>
          </div>
        )}

        {/* Visual Hub */}
        {loading ? (
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-6 h-44 animate-pulse flex items-center gap-6">
            <div className="size-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="h-3 w-3/4 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="h-3 w-2/3 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            </div>
          </div>
        ) : (
          <DriverVisualHub
            totalStops={stops.length}
            completedStops={completedStops.length}
            bottlesDelivered={bottlesDelivered}
            emptyCollected={emptyCollected}
          />
        )}

        {/* 3-Card Breakdown */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 h-28 animate-pulse space-y-3"
              >
                <div className="size-6 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-6 w-14 rounded-lg bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-3 w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
            <CheckCircle2 className="size-6 text-[#34C759] mb-2.5" />
            <p className="text-[24px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums">
              {completedStops.length}
            </p>
            <p className="text-[12.5px] font-semibold text-[#8E8E93]">
              Completed Stops
            </p>
          </div>

          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
            <Droplets className="size-6 text-[#30B0C7] mb-2.5" />
            <p className="text-[24px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums">
              {bottlesDelivered}
            </p>
            <p className="text-[12.5px] font-semibold text-[#8E8E93]">
              Bottles Delivered
            </p>
          </div>

          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
            <Banknote className="size-6 text-[#FF9500] mb-2.5" />
            <p className="text-[24px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums">
              {emptyCollected}
            </p>
            <p className="text-[12.5px] font-semibold text-[#8E8E93]">
              Empties Collected
            </p>
          </div>
          </div>
        )}

        {/* Completed Deliveries Log */}
        <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
          <h3 className="text-[17px] font-extrabold text-[#1C1C1E] dark:text-white mb-4">
            Completed Deliveries
          </h3>
          {completedStops.length === 0 ? (
            <p className="text-[13.5px] text-[#8E8E93] py-6 text-center">
              No completed deliveries yet today.
            </p>
          ) : (
            <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
              {deliveryPagination.paginatedItems.map((s) => (
                <div
                  key={s.orderId}
                  className="py-3.5 flex items-center justify-between gap-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-bold text-[#1C1C1E] dark:text-white truncate">
                      {s.customerName}
                    </p>
                    <p className="text-[12px] text-[#8E8E93]">
                      #{s.orderNumber} · {s.bottlesDelivering} bottles
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[14px] font-extrabold text-[#34C759] tabular-nums">
                      GH₵ {s.amount.toFixed(2)}
                    </p>
                    <p className="text-[11px] text-[#8E8E93]">
                      {s.paymentMethod === "CASH_ON_DELIVERY"
                        ? "Cash"
                        : "Paid online"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {completedStops.length > 0 && (
          <DataPagination
            page={deliveryPagination.page}
            totalPages={deliveryPagination.totalPages}
            totalItems={deliveryPagination.totalItems}
            startItem={deliveryPagination.startItem}
            endItem={deliveryPagination.endItem}
            pageSize={deliveryPagination.pageSize}
            onPageChange={deliveryPagination.setPage}
            onPageSizeChange={deliveryPagination.setPageSize}
            itemLabel="deliveries"
          />
        )}
      </motion.div>
    </AppLayout>
  );
}
