"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Truck,
  Clock,
  CheckCircle2,
  UserPlus,
  X,
  MapPin,
  Droplets,
  Check,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import ManagerPageHeader from "@/components/manager/ManagerPageHeader";
import CompactRingStrip from "@/components/ui/CompactRingStrip";

interface DeliveryStop {
  orderId: string;
  customerName: string;
  address?: string;
  deliveryAddress?: string;
  status: string;
  driverId?: string | null;
  driverName?: string | null;
  vanNumber?: string | null;
  bottleCount?: number;
  productName?: string;
  createdAt?: string;
}

interface DriverOption {
  id: string;
  name: string;
  vanNumber?: string;
  status?: string;
  activeStops?: number;
}

type FilterTab = "ALL" | "NEEDS_DRIVER" | "EN_ROUTE" | "DONE";

export default function ManagerDeliveriesPage() {
  const [stops, setStops] = useState<DeliveryStop[]>([]);
  const [drivers, setDrivers] = useState<DriverOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<FilterTab>("ALL");

  const [assigningStop, setAssigningStop] = useState<DeliveryStop | null>(null);
  const [selectedDriverId, setSelectedDriverId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [ordersRes, driversRes] = await Promise.all([
        fetch("/api/dispatch/orders?status=ALL", { cache: "no-store" }),
        fetch("/api/dispatch/drivers", { cache: "no-store" }),
      ]);
      const [ordersJson, driversJson] = await Promise.all([
        ordersRes.json().catch(() => ({})),
        driversRes.json().catch(() => ({})),
      ]);

      if (ordersJson?.success && Array.isArray(ordersJson.stops)) {
        setStops(ordersJson.stops);
      }
      if (driversJson?.success && Array.isArray(driversJson.drivers)) {
        setDrivers(driversJson.drivers);
      }
    } catch {
      // keep existing state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const counts = useMemo(() => {
    const delivered = stops.filter(
      (s) => s.status === "DELIVERED" || s.status === "COMPLETED"
    ).length;
    const enRoute = stops.filter(
      (s) =>
        s.status === "IN_TRANSIT" ||
        s.status === "EN_ROUTE" ||
        s.status === "DISPATCHED"
    ).length;
    const needsDriver = stops.filter(
      (s) => !s.driverName && s.status !== "DELIVERED" && s.status !== "COMPLETED"
    ).length;
    return {
      all: stops.length,
      delivered,
      enRoute,
      needsDriver,
    };
  }, [stops]);

  const filteredStops = useMemo(() => {
    return stops.filter((s) => {
      const q = search.trim().toLowerCase();
      if (q) {
        const hay = `${s.customerName || ""} ${s.deliveryAddress || s.address || ""} ${s.driverName || ""} ${s.orderId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (tab === "NEEDS_DRIVER") {
        return !s.driverName && s.status !== "DELIVERED" && s.status !== "COMPLETED";
      }
      if (tab === "EN_ROUTE") {
        return (
          s.status === "IN_TRANSIT" ||
          s.status === "EN_ROUTE" ||
          s.status === "DISPATCHED" ||
          (Boolean(s.driverName) && s.status !== "DELIVERED" && s.status !== "COMPLETED")
        );
      }
      if (tab === "DONE") {
        return s.status === "DELIVERED" || s.status === "COMPLETED";
      }
      return true;
    });
  }, [stops, search, tab]);

  const handleAssign = async () => {
    if (!assigningStop || !selectedDriverId) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const driverObj = drivers.find((d) => d.id === selectedDriverId);
      const res = await fetch("/api/dispatch/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: assigningStop.orderId,
          driverId: selectedDriverId,
          vanNumber: driverObj?.vanNumber,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", text: json.message || "Could not assign driver." });
      } else {
        setStops((prev) =>
          prev.map((s) =>
            s.orderId === assigningStop.orderId
              ? {
                  ...s,
                  driverId: selectedDriverId,
                  driverName: driverObj?.name || s.driverName,
                  vanNumber: driverObj?.vanNumber || s.vanNumber,
                }
              : s
          )
        );
        setFeedback({ type: "ok", text: json.message || "Driver assigned." });
        setAssigningStop(null);
        setSelectedDriverId("");
        await loadData();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error assigning driver." });
    } finally {
      setSubmitting(false);
    }
  };

  const completionPct =
    counts.all > 0 ? Math.round((counts.delivered / counts.all) * 100) : 0;
  const deliveryPagination = usePagination(filteredStops, 20);

  return (
    <AppLayout role="MANAGER">
      <div className="space-y-5 pb-8">
        <ManagerPageHeader
          title="Delivery Queue"
          subtitle="Assign drivers and track stops"
          backHref="/manager"
        />

        {feedback && (
          <div
            className={`rounded-2xl px-4 py-3 text-[13px] font-medium flex items-center justify-between ${
              feedback.type === "ok"
                ? "bg-[#34C759]/12 text-[#34C759]"
                : "bg-[#FF3B30]/12 text-[#FF3B30]"
            }`}
          >
            <span>{feedback.text}</span>
            <button onClick={() => setFeedback(null)} className="p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <CompactRingStrip
          title="Delivery Progress"
          subtitle={`${counts.delivered} of ${counts.all} delivered`}
          percent={completionPct}
          ringColor="#34C759"
          loading={loading}
          chips={[
            { label: "Delivered", value: counts.delivered, color: "#34C759" },
            { label: "En Route", value: counts.enRoute, color: "#0A84FF" },
            { label: "No Driver", value: counts.needsDriver, color: "#FF9500" },
          ]}
        />

        {/* Search + Filter Pills */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8E8E93] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, address, driver..."
              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white dark:bg-[#1C1C1E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(
              [
                { id: "ALL", label: "All" },
                { id: "NEEDS_DRIVER", label: `Needs Driver (${counts.needsDriver})` },
                { id: "EN_ROUTE", label: "En Route" },
                { id: "DONE", label: "Done" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors ${
                  tab === item.id
                    ? "bg-[#0A84FF] text-white"
                    : "bg-white dark:bg-[#1C1C1E] text-[#8E8E93]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="space-y-2">
                    <div className="h-4 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="h-3 w-52 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                </div>
                <div className="h-9 w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            ))}
          </div>
        ) : filteredStops.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center">
            <Truck className="w-8 h-8 text-[#8E8E93] mx-auto mb-2" />
            <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
              No matching deliveries
            </p>
            <p className="text-[13px] text-[#8E8E93] mt-1">
              Try switching the filter or clearing your search.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {deliveryPagination.paginatedItems.map((stop) => {
              const isDone =
                stop.status === "DELIVERED" || stop.status === "COMPLETED";
              const isEnRoute =
                stop.status === "IN_TRANSIT" ||
                stop.status === "EN_ROUTE" ||
                stop.status === "DISPATCHED";

              return (
                <div
                  key={stop.orderId}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                        isDone
                          ? "bg-[#34C759]/12 text-[#34C759]"
                          : isEnRoute
                          ? "bg-[#0A84FF]/12 text-[#0A84FF]"
                          : "bg-[#FF9500]/12 text-[#FF9500]"
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : isEnRoute ? (
                        <Truck className="w-5 h-5" />
                      ) : (
                        <Clock className="w-5 h-5" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white truncate">
                          {stop.customerName || `Order #${stop.orderId.slice(-6)}`}
                        </p>
                        <span className="text-[11px] font-semibold text-[#8E8E93] px-2 py-0.5 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                          #{stop.orderId.slice(-6)}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#8E8E93] flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{stop.deliveryAddress || stop.address || "Address pending"}</span>
                      </p>
                      <div className="flex items-center gap-3 mt-1.5 text-[12px] text-[#8E8E93]">
                        {stop.bottleCount ? (
                          <span className="flex items-center gap-1">
                            <Droplets className="w-3.5 h-3.5 text-[#0A84FF]" />
                            {stop.bottleCount} bottles
                          </span>
                        ) : null}
                        {stop.driverName ? (
                          <span className="text-[#1C1C1E] dark:text-white font-medium">
                            Driver: {stop.driverName}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!isDone && (
                      <button
                        onClick={() => {
                          setAssigningStop(stop);
                          setSelectedDriverId(stop.driverId || "");
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold active:scale-[0.98] transition-transform ${
                          stop.driverName
                            ? "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white"
                            : "bg-[#0A84FF] text-white"
                        }`}
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        {stop.driverName ? "Reassign" : "Assign Driver"}
                      </button>
                    )}
                    {isDone && (
                      <span className="px-3.5 py-1.5 rounded-full bg-[#34C759]/12 text-[#34C759] text-[12px] font-semibold">
                        Delivered
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
            </div>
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
          </div>
        )}

        {/* Assign Driver Modal */}
        {assigningStop && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[18px] font-bold text-[#1C1C1E] dark:text-white">
                    Assign Driver
                  </h3>
                  <p className="text-[13px] text-[#8E8E93] mt-0.5">
                    {assigningStop.customerName} · #{assigningStop.orderId.slice(-6)}
                  </p>
                </div>
                <button
                  onClick={() => setAssigningStop(null)}
                  className="w-8 h-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#8E8E93]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {drivers.length === 0 ? (
                  <p className="text-[13px] text-[#8E8E93] py-4 text-center">
                    No active drivers found.
                  </p>
                ) : (
                  drivers.map((driver) => {
                    const selected = selectedDriverId === driver.id;
                    const vanLabel = driver.vanNumber
                      ? driver.vanNumber.toLowerCase().startsWith("van")
                        ? driver.vanNumber
                        : `Van ${driver.vanNumber}`
                      : "Standard Van";
                    return (
                      <button
                        key={driver.id}
                        type="button"
                        onClick={() => setSelectedDriverId(driver.id)}
                        className={`w-full rounded-2xl p-3.5 flex items-center justify-between text-left transition-all cursor-pointer ${
                          selected
                            ? "bg-[#0A84FF]/12 dark:bg-[#0A84FF]/20"
                            : "bg-[#F2F2F7] dark:bg-[#2C2C2E] hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C]"
                        }`}
                      >
                        <div>
                          <p
                            className={`text-[14px] font-semibold ${
                              selected
                                ? "text-[#0A84FF]"
                                : "text-[#1C1C1E] dark:text-white"
                            }`}
                          >
                            {driver.name}
                          </p>
                          <p className="text-[12px] text-[#8E8E93]">
                            {vanLabel}
                            {typeof driver.activeStops === "number"
                              ? ` · ${driver.activeStops} stops`
                              : ""}
                          </p>
                        </div>
                        <span
                          className={`size-6 rounded-full flex items-center justify-center shrink-0 transition-all ${
                            selected
                              ? "bg-[#0A84FF] text-white"
                              : "border-2 border-[#C7C7CC] dark:border-[#48484A]"
                          }`}
                        >
                          {selected && <Check className="size-3.5 stroke-[2.5]" />}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssigningStop(null)}
                  className="flex-1 h-11 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!selectedDriverId || submitting}
                  onClick={handleAssign}
                  className="flex-1 h-11 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold disabled:opacity-50"
                >
                  {submitting ? "Assigning..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
