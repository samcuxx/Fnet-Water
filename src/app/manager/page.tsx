"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Truck,
  Package,
  Cpu,
  Bell,
  ChevronRight,
  Clock,
  CheckCircle2,
  Droplets,
  BarChart3,
  Wallet,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import ManagerPageHeader from "@/components/manager/ManagerPageHeader";
import ManagerVisualHub from "@/components/manager/ManagerVisualHub";

interface DeliveryStop {
  orderId: string;
  customerName: string;
  address: string;
  status: string;
  driverName?: string | null;
  bottleCount?: number;
  productName?: string;
  createdAt?: string;
}

interface DriverSummary {
  id: string;
  name: string;
  status?: string;
}

interface BottleInventoryItem {
  type?: string;
  itemType?: string;
  quantity?: number;
  count?: number;
}

interface DispenserTelemetry {
  id: string;
  isOnline?: boolean;
  status?: string;
}

export default function ManagerHubPage() {
  const [stops, setStops] = useState<DeliveryStop[]>([]);
  const [drivers, setDrivers] = useState<DriverSummary[]>([]);
  const [filledStock, setFilledStock] = useState(0);
  const [emptyReturns, setEmptyReturns] = useState(0);
  const [dispensersOnline, setDispensersOnline] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadHub = useCallback(async () => {
    try {
      const [ordersRes, driversRes, bottlesRes, iotRes] = await Promise.all([
        fetch("/api/dispatch/orders?status=ALL", { cache: "no-store" }),
        fetch("/api/dispatch/drivers", { cache: "no-store" }),
        fetch("/api/inventory/bottles", { cache: "no-store" }),
        fetch("/api/manager/dispensers/iot", { cache: "no-store" }),
      ]);

      const [ordersJson, driversJson, bottlesJson, iotJson] = await Promise.all([
        ordersRes.json().catch(() => ({})),
        driversRes.json().catch(() => ({})),
        bottlesRes.json().catch(() => ({})),
        iotRes.json().catch(() => ({})),
      ]);

      if (ordersJson?.success && Array.isArray(ordersJson.stops)) {
        setStops(ordersJson.stops);
      }
      if (driversJson?.success && Array.isArray(driversJson.drivers)) {
        setDrivers(driversJson.drivers);
      }

      if (bottlesJson?.success && bottlesJson.data) {
        if (Array.isArray(bottlesJson.data)) {
          const items: BottleInventoryItem[] = bottlesJson.data;
          const filled = items.find(
            (b) => (b.type || b.itemType) === "FILLED_BOTTLES"
          );
          const empty = items.find(
            (b) => (b.type || b.itemType) === "EMPTY_BOTTLES"
          );
          setFilledStock(Number(filled?.quantity ?? filled?.count ?? 0));
          setEmptyReturns(Number(empty?.quantity ?? empty?.count ?? 0));
        } else if (typeof bottlesJson.data === "object") {
          setFilledStock(Number(bottlesJson.data.filledWarehouse ?? 0));
          setEmptyReturns(Number(bottlesJson.data.emptyWarehouse ?? 0));
        }
      }

      if (iotJson?.success && Array.isArray(iotJson.data)) {
        const list: DispenserTelemetry[] = iotJson.data;
        const online = list.filter(
          (d) => d.isOnline || d.status === "ONLINE"
        ).length;
        setDispensersOnline(online > 0 ? online : list.length);
      }
    } catch {
      // Keep graceful defaults
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHub();
  }, [loadHub]);

  const totalOrders = stops.length;
  const deliveredOrders = stops.filter(
    (s) => s.status === "DELIVERED" || s.status === "COMPLETED"
  ).length;
  const enRouteOrders = stops.filter(
    (s) => s.status === "IN_TRANSIT" || s.status === "EN_ROUTE" || s.status === "DISPATCHED"
  ).length;
  const pendingStops = stops.filter(
    (s) => s.status === "PENDING" || s.status === "ASSIGNED" || !s.driverName
  );
  const activeDrivers = drivers.filter(
    (d) => d.status !== "OFFLINE"
  ).length;

  return (
    <AppLayout role="MANAGER">
      <div className="space-y-6 pb-8">
        <ManagerPageHeader
          title="Manager Hub"
          subtitle="Dispatch, bottle stock & dispensers"
          showBrand
        />

        {/* Quick Action Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/manager/deliveries"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0A84FF] text-white text-[13px] font-semibold active:scale-[0.98] transition-transform"
          >
            <Truck className="w-4 h-4" />
            Delivery Queue
          </Link>
          <Link
            href="/manager/inventory"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white text-[13px] font-semibold active:scale-[0.98] transition-transform"
          >
            <Package className="w-4 h-4 text-[#30B0C7]" />
            Stock
          </Link>
          <Link
            href="/manager/dispensers"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white text-[13px] font-semibold active:scale-[0.98] transition-transform"
          >
            <Cpu className="w-4 h-4 text-[#34C759]" />
            Dispensers
          </Link>
          <Link
            href="/manager/reports"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white text-[13px] font-semibold active:scale-[0.98] transition-transform"
          >
            <BarChart3 className="w-4 h-4 text-[#AF52DE]" />
            Reports
          </Link>
          <Link
            href="/manager/wallet"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white text-[13px] font-semibold active:scale-[0.98] transition-transform"
          >
            <Wallet className="w-4 h-4 text-[#34C759]" />
            Wallets &amp; Approvals
          </Link>
        </div>

        {/* Live Visual Hub */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 animate-pulse">
            <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 sm:p-6 min-h-[220px] flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <div className="h-4 w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-3.5 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
              <div className="flex items-center gap-5 my-auto">
                <div className="size-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="h-3 w-28 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                </div>
              </div>
            </div>
            <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 sm:p-6 min-h-[220px] flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="h-4 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-4 w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
              <div className="grid grid-cols-5 gap-3 items-end h-[112px] mt-4">
                {[0.55, 0.4, 0.75, 0.65, 0.5].map((ratio, idx) => (
                  <div
                    key={idx}
                    className="w-full rounded-t-xl bg-[#F2F2F7] dark:bg-[#2C2C2E]"
                    style={{ height: `${ratio * 100}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <ManagerVisualHub
            totalOrders={totalOrders}
            deliveredOrders={deliveredOrders}
            pendingOrders={pendingStops.length}
            enRouteOrders={enRouteOrders}
            activeDrivers={activeDrivers}
            filledStock={filledStock}
            emptyReturns={emptyReturns}
            dispensersOnline={dispensersOnline}
          />
        )}

        {/* Explore Grid */}
        <section className="space-y-3">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93] px-1">
            Explore
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                title: "Deliveries",
                subtitle: `${pendingStops.length} needing attention`,
                href: "/manager/deliveries",
                icon: Truck,
                tint: "bg-[#0A84FF]/12 text-[#0A84FF]",
              },
              {
                title: "Bottle Stock",
                subtitle: `${filledStock.toLocaleString()} filled ready`,
                href: "/manager/inventory",
                icon: Package,
                tint: "bg-[#30B0C7]/12 text-[#30B0C7]",
              },
              {
                title: "Dispensers",
                subtitle: `${dispensersOnline} active units`,
                href: "/manager/dispensers",
                icon: Cpu,
                tint: "bg-[#34C759]/12 text-[#34C759]",
              },
              {
                title: "Alerts",
                subtitle: "Operational feed",
                href: "/notifications",
                icon: Bell,
                tint: "bg-[#FF9500]/12 text-[#FF9500]",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-4 flex flex-col justify-between min-h-[116px] active:scale-[0.98] transition-transform"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center ${item.tint}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#C7C7CC] dark:text-[#48484A]" />
                  </div>
                  <div className="mt-3">
                    <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white tracking-tight">
                      {item.title}
                    </p>
                    {loading ? (
                      <div className="h-3 w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] mt-1.5 animate-pulse" />
                    ) : (
                      <p className="text-[12px] text-[#8E8E93] mt-0.5 truncate">
                        {item.subtitle}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Needs Driver Queue */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
              Dispatch Queue
            </h2>
            <Link
              href="/manager/deliveries"
              className="text-[13px] font-semibold text-[#0A84FF]"
            >
              See all
            </Link>
          </div>

          {loading ? (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] animate-pulse">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="space-y-2">
                      <div className="h-3.5 w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                      <div className="h-2.5 w-44 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    </div>
                  </div>
                  <div className="h-6 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                </div>
              ))}
            </div>
          ) : pendingStops.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#34C759]/12 text-[#34C759] flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
                All orders dispatched
              </p>
              <p className="text-[13px] text-[#8E8E93] mt-1">
                Every active delivery has an assigned driver.
              </p>
            </div>
          ) : (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {pendingStops.slice(0, 4).map((stop) => (
                <Link
                  key={stop.orderId}
                  href="/manager/deliveries"
                  className="p-4 flex items-center justify-between gap-3 hover:bg-[#F2F2F7]/60 dark:hover:bg-[#2C2C2E]/50 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-[#FF9500]/12 text-[#FF9500] flex items-center justify-center shrink-0">
                      {stop.driverName ? (
                        <Droplets className="w-5 h-5" />
                      ) : (
                        <Clock className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                        {stop.customerName || `Order #${stop.orderId.slice(-6)}`}
                      </p>
                      <p className="text-[13px] text-[#8E8E93] truncate">
                        {stop.address || "Address pending"}
                        {stop.bottleCount ? ` · ${stop.bottleCount} bottles` : ""}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-[12px] font-semibold shrink-0 ${
                      stop.driverName
                        ? "bg-[#0A84FF]/12 text-[#0A84FF]"
                        : "bg-[#FF9500]/12 text-[#FF9500]"
                    }`}
                  >
                    {stop.driverName || "Assign"}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
