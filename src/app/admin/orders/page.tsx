"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, ShoppingBag, Clock, CheckCircle2, Truck, X } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

interface OrderRecord {
  id: string;
  customerName?: string;
  address?: string;
  status: string;
  totalGHS?: number;
  totalAmount?: number;
  createdAt?: string;
}

type OrderTab = "ALL" | "PENDING" | "EN_ROUTE" | "DELIVERED";

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "IN_TRANSIT",
  "DELIVERED",
  "CANCELLED",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<OrderTab>("ALL");

  const [editingOrder, setEditingOrder] = useState<OrderRecord | null>(null);
  const [nextStatus, setNextStatus] = useState("CONFIRMED");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (json?.success && Array.isArray(json.orders)) {
        setOrders(json.orders);
      }
    } catch {
      // keep existing
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const counts = useMemo(() => {
    const delivered = orders.filter(
      (o) => o.status === "DELIVERED" || o.status === "COMPLETED"
    ).length;
    const enRoute = orders.filter(
      (o) =>
        o.status === "IN_TRANSIT" ||
        o.status === "EN_ROUTE" ||
        o.status === "DISPATCHED"
    ).length;
    const pending = orders.filter(
      (o) =>
        o.status === "PENDING" ||
        o.status === "CONFIRMED" ||
        o.status === "ASSIGNED"
    ).length;
    return { all: orders.length, delivered, enRoute, pending };
  }, [orders]);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const q = search.trim().toLowerCase();
      if (q) {
        const hay = `${o.customerName || ""} ${o.address || ""} ${o.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (tab === "PENDING") {
        return o.status === "PENDING" || o.status === "CONFIRMED" || o.status === "ASSIGNED";
      }
      if (tab === "EN_ROUTE") {
        return o.status === "IN_TRANSIT" || o.status === "EN_ROUTE" || o.status === "DISPATCHED";
      }
      if (tab === "DELIVERED") {
        return o.status === "DELIVERED" || o.status === "COMPLETED";
      }
      return true;
    });
  }, [orders, search, tab]);

  const handleUpdateStatus = async () => {
    if (!editingOrder) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(editingOrder.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", text: json.message || "Failed to update order." });
      } else {
        setFeedback({ type: "ok", text: `Order updated to ${nextStatus}.` });
        setEditingOrder(null);
        await loadOrders();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error updating order." });
    } finally {
      setSaving(false);
    }
  };

  const donePct = counts.all > 0 ? Math.round((counts.delivered / counts.all) * 100) : 0;

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="Orders"
          subtitle="Manage & update customer orders"
          backHref="/admin"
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

        {loading ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 h-[108px] animate-pulse flex flex-col justify-between">
            <div className="flex justify-between">
              <div className="h-3.5 w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="h-3.5 w-14 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="h-3 w-48 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
          </div>
        ) : (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                Order Fulfillment
              </span>
              <span className="text-[15px] font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                {donePct}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden flex">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${counts.all ? (counts.delivered / counts.all) * 100 : 0}%`,
                }}
                transition={{ duration: 0.6 }}
                className="h-full bg-[#34C759]"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${counts.all ? (counts.enRoute / counts.all) * 100 : 0}%`,
                }}
                transition={{ duration: 0.6, delay: 0.08 }}
                className="h-full bg-[#0A84FF]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#8E8E93]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#34C759]" />
                {counts.delivered} Delivered
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0A84FF]" />
                {counts.enRoute} En Route
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#FF9500]" />
                {counts.pending} Pending
              </span>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8E8E93] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, address, order ID..."
              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white dark:bg-[#1C1C1E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(
              [
                { id: "ALL", label: "All" },
                { id: "PENDING", label: "Pending" },
                { id: "EN_ROUTE", label: "En Route" },
                { id: "DELIVERED", label: "Delivered" },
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

        {loading ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] animate-pulse">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="space-y-2">
                    <div className="h-4 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="h-3 w-48 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                </div>
                <div className="h-6 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center">
            <ShoppingBag className="w-8 h-8 text-[#8E8E93] mx-auto mb-2" />
            <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
              No matching orders
            </p>
          </div>
        ) : (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
            {filtered.map((order) => {
              const isDone =
                order.status === "DELIVERED" || order.status === "COMPLETED";
              const isEnRoute =
                order.status === "IN_TRANSIT" ||
                order.status === "EN_ROUTE" ||
                order.status === "DISPATCHED";
              const total = Number(order.totalGHS ?? order.totalAmount ?? 0);
              return (
                <div
                  key={order.id}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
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
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                        {order.customerName || `Order #${order.id.slice(-6)}`}
                      </p>
                      <p className="text-[12.5px] text-[#8E8E93] truncate">
                        GHS {total.toLocaleString()}
                        {order.address ? ` · ${order.address}` : ""}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingOrder(order);
                      setNextStatus(order.status);
                    }}
                    className={`px-3 py-1.5 rounded-full text-[11.5px] font-semibold shrink-0 cursor-pointer hover:opacity-85 transition ${
                      isDone
                        ? "bg-[#34C759]/12 text-[#34C759]"
                        : isEnRoute
                        ? "bg-[#0A84FF]/12 text-[#0A84FF]"
                        : "bg-[#FF9500]/12 text-[#FF9500]"
                    }`}
                  >
                    {order.status.replaceAll("_", " ")}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {editingOrder && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[18px] font-bold text-[#1C1C1E] dark:text-white">
                    Update Order Status
                  </h3>
                  <p className="text-[13px] text-[#8E8E93] mt-0.5">
                    {editingOrder.customerName || `#${editingOrder.id.slice(-6)}`}
                  </p>
                </div>
                <button
                  onClick={() => setEditingOrder(null)}
                  className="w-8 h-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#8E8E93]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                {ORDER_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setNextStatus(st)}
                    className={`w-full rounded-2xl p-3.5 text-left text-[14px] font-semibold transition ${
                      nextStatus === st
                        ? "bg-[#0A84FF]/12 text-[#0A84FF] ring-2 ring-[#0A84FF]"
                        : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white"
                    }`}
                  >
                    {st.replaceAll("_", " ")}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="flex-1 h-11 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleUpdateStatus}
                  className="flex-1 h-11 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold disabled:opacity-50"
                >
                  {saving ? "Updating..." : "Save Status"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
