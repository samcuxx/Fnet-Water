"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Truck,
  Package,
  Cpu,
  Users,
  UserCheck,
  Wallet,
  BarChart3,
  ChevronRight,
  Clock,
  CheckCircle2,
  Droplets,
  SlidersHorizontal,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminVisualHub from "@/components/admin/AdminVisualHub";

interface OrderRecord {
  id: string;
  customerName?: string;
  address?: string;
  status: string;
  totalGHS?: number;
  totalAmount?: number;
  createdAt?: string;
}

interface BottleInventoryItem {
  type?: string;
  itemType?: string;
  quantity?: number;
  count?: number;
}

export default function AdminHubPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [filledStock, setFilledStock] = useState(0);
  const [dispensersOnline, setDispensersOnline] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);
  const [revenueGHS, setRevenueGHS] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadHub = useCallback(async () => {
    try {
      const [ordersRes, bottlesRes, iotRes, custRes, txRes] = await Promise.all([
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/inventory/bottles", { cache: "no-store" }),
        fetch("/api/manager/dispensers/iot", { cache: "no-store" }),
        fetch("/api/admin/customers", { cache: "no-store" }),
        fetch("/api/admin/transactions", { cache: "no-store" }),
      ]);

      const [ordersJson, bottlesJson, iotJson, custJson, txJson] = await Promise.all([
        ordersRes.json().catch(() => ({})),
        bottlesRes.json().catch(() => ({})),
        iotRes.json().catch(() => ({})),
        custRes.json().catch(() => ({})),
        txRes.json().catch(() => ({})),
      ]);

      if (ordersJson?.success && Array.isArray(ordersJson.orders)) {
        setOrders(ordersJson.orders);
      }

      if (bottlesJson?.success && bottlesJson.data) {
        if (Array.isArray(bottlesJson.data)) {
          const items: BottleInventoryItem[] = bottlesJson.data;
          const filled = items.find((b) => (b.type || b.itemType) === "FILLED_BOTTLES");
          setFilledStock(Number(filled?.quantity ?? filled?.count ?? 0));
        } else if (typeof bottlesJson.data === "object") {
          setFilledStock(Number(bottlesJson.data.filledWarehouse ?? 0));
        }
      }

      if (iotJson?.success && Array.isArray(iotJson.data)) {
        setDispensersOnline(iotJson.data.length);
      }

      if (custJson?.success) {
        setCustomerCount(Number(custJson.total ?? custJson.customers?.length ?? 0));
      }

      if (txJson?.success && txJson.metrics) {
        setRevenueGHS(
          Number(
            txJson.metrics.totalVolumeGHS ??
              txJson.metrics.totalRevenueGHS ??
              txJson.metrics.netRevenueGHS ??
              0
          )
        );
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

  const totalOrders = orders.length;
  const deliveredOrders = orders.filter(
    (o) => o.status === "DELIVERED" || o.status === "COMPLETED"
  ).length;
  const enRouteOrders = orders.filter(
    (o) => o.status === "IN_TRANSIT" || o.status === "EN_ROUTE" || o.status === "DISPATCHED"
  ).length;
  const pendingOrders = orders.filter(
    (o) => o.status === "PENDING" || o.status === "CONFIRMED" || o.status === "ASSIGNED"
  );

  const computedRevenue =
    revenueGHS > 0
      ? revenueGHS
      : orders.reduce((acc, o) => acc + Number(o.totalGHS ?? o.totalAmount ?? 0), 0);

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-6 pb-8">
        <AdminPageHeader
          title="Admin Hub"
          subtitle="Orders, fleet, users & revenue"
          showBrand
        />

        {/* Quick Action Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0A84FF] text-white text-[13px] font-semibold active:scale-[0.98] transition-transform"
          >
            <ShoppingBag className="w-4 h-4" />
            Orders
          </Link>
          <Link
            href="/admin/deliveries"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white text-[13px] font-semibold active:scale-[0.98] transition-transform"
          >
            <Truck className="w-4 h-4 text-[#34C759]" />
            Deliveries
          </Link>
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white text-[13px] font-semibold active:scale-[0.98] transition-transform"
          >
            <Users className="w-4 h-4 text-[#30B0C7]" />
            Staff
          </Link>
          <Link
            href="/admin/reports"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white text-[13px] font-semibold active:scale-[0.98] transition-transform"
          >
            <BarChart3 className="w-4 h-4 text-[#AF52DE]" />
            Reports
          </Link>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white text-[13px] font-semibold active:scale-[0.98] transition-transform"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#FF9500]" />
            Rules &amp; Rewards
          </Link>
          <Link
            href="/admin/wallet"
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
              <div className="grid grid-cols-5 gap-3 items-end h-[116px] mt-4">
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
          <AdminVisualHub
            totalOrders={totalOrders}
            deliveredOrders={deliveredOrders}
            pendingOrders={pendingOrders.length}
            enRouteOrders={enRouteOrders}
            revenueGHS={computedRevenue}
            filledStock={filledStock}
            dispensersOnline={dispensersOnline}
            customerCount={customerCount}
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
                title: "Orders",
                subtitle: `${totalOrders} total orders`,
                href: "/admin/orders",
                icon: ShoppingBag,
                tint: "bg-[#0A84FF]/12 text-[#0A84FF]",
              },
              {
                title: "Deliveries",
                subtitle: `${enRouteOrders} en route now`,
                href: "/admin/deliveries",
                icon: Truck,
                tint: "bg-[#34C759]/12 text-[#34C759]",
              },
              {
                title: "Bottle Stock",
                subtitle: `${filledStock.toLocaleString()} filled ready`,
                href: "/admin/inventory",
                icon: Package,
                tint: "bg-[#FF9500]/12 text-[#FF9500]",
              },
              {
                title: "Dispensers",
                subtitle: `${dispensersOnline} units tracked`,
                href: "/admin/dispensers",
                icon: Cpu,
                tint: "bg-[#30B0C7]/12 text-[#30B0C7]",
              },
              {
                title: "Staff & Roles",
                subtitle: "Managers, drivers & agents",
                href: "/admin/users",
                icon: Users,
                tint: "bg-[#0A84FF]/12 text-[#0A84FF]",
              },
              {
                title: "Customers",
                subtitle: `${customerCount} registered`,
                href: "/admin/customers",
                icon: UserCheck,
                tint: "bg-[#30B0C7]/12 text-[#30B0C7]",
              },
              {
                title: "Transactions",
                subtitle: `GHS ${computedRevenue.toLocaleString()}`,
                href: "/admin/finance/transactions",
                icon: Wallet,
                tint: "bg-[#34C759]/12 text-[#34C759]",
              },
              {
                title: "Reports",
                subtitle: "Analytics & CSV exports",
                href: "/admin/reports",
                icon: BarChart3,
                tint: "bg-[#AF52DE]/12 text-[#AF52DE]",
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

        {/* Recent Orders */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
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
          ) : orders.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#34C759]/12 text-[#34C759] flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
                No orders yet
              </p>
            </div>
          ) : (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {orders.slice(0, 4).map((order) => {
                const isDone =
                  order.status === "DELIVERED" || order.status === "COMPLETED";
                return (
                  <Link
                    key={order.id}
                    href="/admin/orders"
                    className="p-4 flex items-center justify-between gap-3 hover:bg-[#F2F2F7]/60 dark:hover:bg-[#2C2C2E]/50 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                          isDone
                            ? "bg-[#34C759]/12 text-[#34C759]"
                            : "bg-[#0A84FF]/12 text-[#0A84FF]"
                        }`}
                      >
                        {isDone ? (
                          <Droplets className="w-5 h-5" />
                        ) : (
                          <Clock className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                          {order.customerName || `Order #${order.id.slice(-6)}`}
                        </p>
                        <p className="text-[13px] text-[#8E8E93] truncate">
                          GHS {Number(order.totalGHS ?? order.totalAmount ?? 0).toLocaleString()}
                          {order.address ? ` · ${order.address}` : ""}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-[12px] font-semibold shrink-0 ${
                        isDone
                          ? "bg-[#34C759]/12 text-[#34C759]"
                          : "bg-[#FF9500]/12 text-[#FF9500]"
                      }`}
                    >
                      {order.status.replaceAll("_", " ")}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
