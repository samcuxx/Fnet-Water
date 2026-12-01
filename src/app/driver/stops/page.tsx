"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Search,
  MapPin,
  Phone,
  Navigation,
  CheckCircle2,
  Truck,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import DriverPageHeader from "@/components/driver/DriverPageHeader";
import Modal from "@/components/ui/Modal";
import type { DeliveryStop } from "@/lib/dispatch-store";

export default function DriverStopsPage() {
  const [stops, setStops] = useState<DeliveryStop[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "EN_ROUTE" | "DONE">(
    "ALL"
  );
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [isExchangeModalOpen, setIsExchangeModalOpen] = useState(false);
  const [activeStop, setActiveStop] = useState<DeliveryStop | null>(null);
  const [filledDelivered, setFilledDelivered] = useState(4);
  const [emptyCollected, setEmptyCollected] = useState(4);
  const [damagedCount, setDamagedCount] = useState(0);
  const [cashCollected, setCashCollected] = useState(0);
  const [customerNotes, setCustomerNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadStops = useCallback(async () => {
    try {
      const res = await fetch("/api/driver/stops");
      const data = await res.json();
      if (data.success && data.stops) {
        setStops(data.stops);
      }
    } catch (err) {
      console.error("Failed to load stops:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStops();
  }, [loadStops]);

  const filteredStops = useMemo(() => {
    const q = search.toLowerCase().trim();
    return stops.filter((s) => {
      const matchesSearch =
        !q ||
        s.customerName.toLowerCase().includes(q) ||
        s.orderNumber.toLowerCase().includes(q) ||
        s.deliveryAddress.toLowerCase().includes(q);
      const matchesFilter =
        filter === "ALL" ||
        (filter === "DONE" && s.status === "DELIVERED") ||
        (filter === "EN_ROUTE" && s.status === "OUT_FOR_DELIVERY") ||
        (filter === "PENDING" &&
          s.status !== "DELIVERED" &&
          s.status !== "OUT_FOR_DELIVERY");
      return matchesSearch && matchesFilter;
    });
  }, [stops, search, filter]);

  const handleStartDelivery = async (stop: DeliveryStop) => {
    try {
      const res = await fetch("/api/driver/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: stop.orderId }),
      });
      const data = await res.json();
      if (data.success) {
        setStops((prev) =>
          prev.map((s) =>
            s.orderId === stop.orderId
              ? { ...s, status: "OUT_FOR_DELIVERY" }
              : s
          )
        );
        setFeedback({
          type: "success",
          text: `Heading to ${stop.customerName}.`,
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Network error occurred." });
    }
  };

  const openExchangeModal = (stop: DeliveryStop) => {
    setActiveStop(stop);
    setFilledDelivered(stop.bottlesDelivering);
    setEmptyCollected(stop.expectedEmpty);
    setDamagedCount(0);
    setCashCollected(stop.paymentMethod === "CASH_ON_DELIVERY" ? stop.amount : 0);
    setCustomerNotes("Handed to customer in person");
    setIsExchangeModalOpen(true);
  };

  const handleSubmitExchange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStop) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/driver/exchange", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: activeStop.orderId,
          filledDelivered,
          emptyCollected,
          damagedCount,
          cashCollected,
          customerNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({
          type: "error",
          text: data.message || "Failed to finish delivery.",
        });
        setIsSubmitting(false);
        return;
      }

      setStops((prev) =>
        prev.map((s) => (s.orderId === activeStop.orderId ? data.stop : s))
      );
      setIsExchangeModalOpen(false);
      setFeedback({ type: "success", text: "Delivery completed!" });
    } catch {
      setFeedback({ type: "error", text: "Network error occurred." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const stopPagination = usePagination(filteredStops, 20);

  return (
    <AppLayout role="DRIVER">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-5"
      >
        <DriverPageHeader
          title="Stops"
          subtitle={`${stops.filter((s) => s.status !== "DELIVERED").length} pending deliveries`}
          backHref="/driver"
        />

        {feedback && (
          <div
            className={`px-4 py-3 rounded-2xl text-[13.5px] font-semibold ${
              feedback.type === "success"
                ? "bg-[#34C759]/12 text-[#248A3D] dark:text-[#30D158]"
                : "bg-[#FF3B30]/12 text-[#FF3B30]"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="size-4 text-[#8E8E93] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search customer, order, or address"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 pl-10 pr-4 rounded-full bg-white dark:bg-[#1C1C1E] text-[14px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:shadow-none"
            />
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-full bg-white dark:bg-[#1C1C1E] shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:shadow-none overflow-x-auto">
            {[
              { id: "ALL" as const, label: "All" },
              { id: "PENDING" as const, label: "Pending" },
              { id: "EN_ROUTE" as const, label: "On the Way" },
              { id: "DONE" as const, label: "Done" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition cursor-pointer whitespace-nowrap ${
                  filter === tab.id
                    ? "bg-[#007AFF] dark:bg-[#0A84FF] text-white"
                    : "text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stops List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 space-y-4 animate-pulse"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 flex-1">
                    <div className="size-11 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 w-40 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                      <div className="h-3 w-56 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    </div>
                  </div>
                  <div className="h-6 w-16 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-black/[0.05] dark:border-white/[0.06]">
                  <div className="h-8 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="h-8 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="h-8 w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] ml-auto" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredStops.length === 0 ? (
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-10 text-center shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
            <MapPin className="size-9 text-[#30B0C7] mx-auto mb-2" />
            <p className="text-[16px] font-bold text-[#1C1C1E] dark:text-white">
              No stops found
            </p>
            <p className="text-[13px] text-[#8E8E93] mt-1">
              {search
                ? `No stops match "${search}".`
                : "Assigned deliveries will appear here."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {stopPagination.paginatedItems.map((stop) => {
              const isDelivered = stop.status === "DELIVERED";
              const isEnRoute = stop.status === "OUT_FOR_DELIVERY";

              return (
                <div
                  key={stop.orderId}
                  className={`p-4 sm:p-5 space-y-4 ${
                    isDelivered ? "opacity-75" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`size-11 rounded-full flex items-center justify-center shrink-0 ${
                          isDelivered
                            ? "bg-[#34C759]/12 text-[#34C759]"
                            : isEnRoute
                            ? "bg-[#007AFF]/12 text-[#007AFF]"
                            : "bg-[#FF9500]/12 text-[#FF9500]"
                        }`}
                      >
                        <Truck className="size-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[16px] font-extrabold text-[#1C1C1E] dark:text-white truncate">
                            {stop.customerName}
                          </span>
                          <span className="text-[12px] font-mono text-[#8E8E93]">
                            #{stop.orderNumber}
                          </span>
                        </div>
                        <p className="text-[13px] text-[#8E8E93] mt-0.5 truncate">
                          {stop.deliveryAddress}
                          {stop.digitalAddress ? ` · ${stop.digitalAddress}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          isDelivered
                            ? "bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]"
                            : isEnRoute
                            ? "bg-[#007AFF]/15 text-[#007AFF] dark:text-[#0A84FF]"
                            : "bg-[#FF9500]/15 text-[#C93400] dark:text-[#FF9F0A]"
                        }`}
                      >
                        {isDelivered
                          ? "Done"
                          : isEnRoute
                          ? "On the Way"
                          : "Pending"}
                      </span>
                      <p className="text-[12.5px] font-bold text-[#1C1C1E] dark:text-white mt-1.5">
                        {stop.bottlesDelivering} bottles
                      </p>
                    </div>
                  </div>

                  {!isDelivered && (
                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-black/[0.05] dark:border-white/[0.06]">
                      {stop.customerPhone && (
                        <a
                          href={`tel:${stop.customerPhone}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12.5px] font-bold bg-[#34C759] text-white"
                        >
                          <Phone className="size-3.5" />
                          Call
                        </a>
                      )}
                      {!isEnRoute && (
                        <button
                          type="button"
                          onClick={() => handleStartDelivery(stop)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12.5px] font-bold bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white cursor-pointer"
                        >
                          <Navigation className="size-3.5 text-[#007AFF]" />
                          Start
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openExchangeModal(stop)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12.5px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white cursor-pointer ml-auto"
                      >
                        <CheckCircle2 className="size-3.5" />
                        Complete
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            </div>
            <DataPagination
              page={stopPagination.page}
              totalPages={stopPagination.totalPages}
              totalItems={stopPagination.totalItems}
              startItem={stopPagination.startItem}
              endItem={stopPagination.endItem}
              pageSize={stopPagination.pageSize}
              onPageChange={stopPagination.setPage}
              onPageSizeChange={stopPagination.setPageSize}
              itemLabel="stops"
            />
          </div>
        )}

        {/* Complete Stop Modal */}
        <Modal
          isOpen={isExchangeModalOpen}
          onClose={() => setIsExchangeModalOpen(false)}
          title={
            activeStop
              ? `Complete #${activeStop.orderNumber}`
              : "Complete Delivery"
          }
        >
          {activeStop && (
            <form onSubmit={handleSubmitExchange} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                    Bottles Delivered
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={filledDelivered}
                    onChange={(e) =>
                      setFilledDelivered(parseInt(e.target.value || "0", 10))
                    }
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[15px] font-bold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                    Empties Collected
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={emptyCollected}
                    onChange={(e) =>
                      setEmptyCollected(parseInt(e.target.value || "0", 10))
                    }
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[15px] font-bold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                    Damaged
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={damagedCount}
                    onChange={(e) =>
                      setDamagedCount(parseInt(e.target.value || "0", 10))
                    }
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[15px] font-bold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                    Cash Collected (GH₵)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={cashCollected}
                    onChange={(e) =>
                      setCashCollected(parseFloat(e.target.value || "0"))
                    }
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[15px] font-bold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                  Note
                </label>
                <input
                  type="text"
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-full bg-[#34C759] text-white text-[14px] font-bold cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Confirm Delivery"}
              </button>
            </form>
          )}
        </Modal>
      </motion.div>
    </AppLayout>
  );
}
