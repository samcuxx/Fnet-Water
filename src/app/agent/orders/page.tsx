"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { Droplets, CheckCircle2, Package } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import AgentPageHeader from "@/components/agent/AgentPageHeader";
import {
  SendRefillModal,
  type AgentCustomerItem,
} from "@/components/agent/AgentModals";

interface SentOrderItem {
  id: string;
  customerName: string;
  qty: number;
  total: number;
  createdAt: string;
}

export default function AgentOrdersPage() {
  const [customers, setCustomers] = useState<AgentCustomerItem[]>([]);
  const [sentOrders, setSentOrders] = useState<SentOrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"NEEDS_REFILL" | "ALL" | "SENT">(
    "NEEDS_REFILL"
  );
  const [orderCustomer, setOrderCustomer] = useState<AgentCustomerItem | null>(
    null
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/agent/stats");
      const data = await res.json();
      if (data.success && data.stats) {
        const mapped: AgentCustomerItem[] = (
          data.stats.referees || []
        ).map((c: any, idx: number) => ({
          id: c.id || `c_${idx}`,
          customerName: c.customerName || "Customer",
          customerCode: `CUST-${1000 + idx}`,
          phone: c.phone || "",
          deliveryArea: c.deliveryArea || "Customer Address",
          bottlesHeld: 2,
          dispenserStatus: "Refill Only",
          status: idx % 3 === 1 ? "NEEDS_REFILL" : "ACTIVE",
          refillsCount: c.refillsCount ?? 0,
          lastOrderDate: c.onboardedDate
            ? new Date(c.onboardedDate).toLocaleDateString()
            : "Active",
        }));
        setCustomers(mapped);
      }
    } catch (err) {
      console.error("Failed to load agent orders:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const needsRefillList = useMemo(
    () =>
      customers.filter(
        (c) => c.status === "NEEDS_REFILL" || c.status === "PENDING"
      ),
    [customers]
  );

  const stockedCount = Math.max(0, customers.length - needsRefillList.length);
  const stockedPct =
    customers.length > 0
      ? Math.round((stockedCount / customers.length) * 100)
      : 100;

  const displayCustomers =
    filter === "NEEDS_REFILL" ? needsRefillList : customers;

  const customerPagination = usePagination(displayCustomers, 20);

  return (
    <AppLayout role="AGENT">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-5"
      >
        <AgentPageHeader
          title="Orders"
          subtitle="Send refills & track customer water"
          backHref="/agent"
        />

        {feedback && (
          <div className="bg-[#34C759]/12 text-[#248A3D] dark:text-[#30D158] px-4 py-3 rounded-2xl text-[13.5px] font-semibold flex items-center justify-between">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="font-bold ml-3 cursor-pointer"
            >
              Close
            </button>
          </div>
        )}

        {/* Segmented Control */}
        <div className="flex items-center gap-1.5 p-1 rounded-full bg-white dark:bg-[#1C1C1E] w-fit shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:shadow-none">
          {[
            {
              id: "NEEDS_REFILL" as const,
              label: `Need Refill (${needsRefillList.length})`,
            },
            { id: "ALL" as const, label: `All (${customers.length})` },
            { id: "SENT" as const, label: `Sent (${sentOrders.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-1.5 rounded-full text-[12.5px] font-bold transition cursor-pointer ${
                filter === tab.id
                  ? "bg-[#007AFF] dark:bg-[#0A84FF] text-white"
                  : "text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Refill Status Progress Card */}
        {loading ? (
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 space-y-3 animate-pulse">
            <div className="flex justify-between">
              <div className="h-4 w-28 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="h-4 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="flex justify-between">
              <div className="h-3 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="h-3 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            </div>
          </div>
        ) : (
          customers.length > 0 && (
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[15px] font-bold text-[#30B0C7] dark:text-[#64D2FF]">
                  <Droplets className="size-4" />
                  Refill Status
                </span>
                <span className="text-[14px] font-bold text-[#1C1C1E] dark:text-white">
                  {stockedPct}% stocked
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(8, stockedPct)}%` }}
                  transition={{ duration: 0.7 }}
                  className="h-full rounded-full bg-[#34C759]"
                />
              </div>
              <div className="flex justify-between text-[12px] text-[#8E8E93]">
                <span>
                  {stockedCount} stocked · {needsRefillList.length} low water
                </span>
                <span>{sentOrders.length} sent today</span>
              </div>
            </div>
          )
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 flex items-center justify-between gap-4 animate-pulse"
              >
                <div className="flex items-center gap-3.5 flex-1">
                  <div className="size-10 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="h-3 w-48 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                </div>
                <div className="h-9 w-28 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            ))}
          </div>
        ) : filter === "SENT" ? (
          sentOrders.length === 0 ? (
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-10 text-center shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
              <CheckCircle2 className="size-9 text-[#34C759] mx-auto mb-2" />
              <p className="text-[16px] font-bold text-[#1C1C1E] dark:text-white">
                No Orders Sent Yet
              </p>
              <p className="text-[13px] text-[#8E8E93] mt-1 mb-4">
                Refill orders you place for customers will show up here.
              </p>
              <button
                type="button"
                onClick={() => setFilter("NEEDS_REFILL")}
                className="px-5 py-2.5 rounded-full text-[13.5px] font-bold bg-[#007AFF] text-white cursor-pointer"
              >
                See Customers Needing Refill
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {sentOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="size-10 rounded-full bg-[#30B0C7]/12 flex items-center justify-center">
                      <Package className="size-5 text-[#30B0C7]" />
                    </div>
                    <div>
                      <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                        {ord.customerName}
                      </p>
                      <p className="text-[12.5px] text-[#8E8E93]">
                        {ord.qty} bottles · GH₵ {ord.total.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]">
                    Sent
                  </span>
                </div>
              ))}
            </div>
          )
        ) : displayCustomers.length === 0 ? (
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-10 text-center shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
            <Droplets className="size-9 text-[#30B0C7] mx-auto mb-2" />
            <p className="text-[16px] font-bold text-[#1C1C1E] dark:text-white">
              {filter === "NEEDS_REFILL"
                ? "All Customers Stocked"
                : "No Customers Yet"}
            </p>
            <p className="text-[13px] text-[#8E8E93] mt-1">
              {filter === "NEEDS_REFILL"
                ? "Everyone has enough water right now."
                : "Add your customers first so you can send refills."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {customerPagination.paginatedItems.map((c) => (
              <div
                key={c.id}
                className="p-4 sm:p-5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="size-10 rounded-full bg-[#007AFF]/12 flex items-center justify-center shrink-0">
                    <Droplets className="size-5 text-[#007AFF] dark:text-[#0A84FF]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-[15.5px] font-bold text-[#1C1C1E] dark:text-white break-words">
                        {c.customerName}
                      </p>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          c.status === "NEEDS_REFILL"
                            ? "bg-[#FF3B30]/15 text-[#FF3B30]"
                            : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#8E8E93]"
                        }`}
                      >
                        {c.status === "NEEDS_REFILL"
                          ? "Low Water"
                          : `${c.refillsCount} Refills`}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[#8E8E93] break-words mt-0.5">
                      {c.deliveryArea} · {c.customerCode}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOrderCustomer(c)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full text-[12px] sm:text-[13px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition cursor-pointer shrink-0"
                >
                  <Droplets className="size-4" />
                  Send Refill
                </button>
              </div>
            ))}
            </div>
            <DataPagination
              page={customerPagination.page}
              totalPages={customerPagination.totalPages}
              totalItems={customerPagination.totalItems}
              startItem={customerPagination.startItem}
              endItem={customerPagination.endItem}
              pageSize={customerPagination.pageSize}
              onPageChange={customerPagination.setPage}
              onPageSizeChange={customerPagination.setPageSize}
              itemLabel="customers"
            />
          </div>
        )}

        <SendRefillModal
          customer={orderCustomer}
          onClose={() => setOrderCustomer(null)}
          onSent={(c, qty, total) => {
            setSentOrders((prev) => [
              {
                id: `ord_${Date.now()}`,
                customerName: c.customerName,
                qty,
                total,
                createdAt: new Date().toISOString(),
              },
              ...prev,
            ]);
            setFeedback(`Sent ${qty} refill bottles for ${c.customerName}.`);
          }}
        />
      </motion.div>
    </AppLayout>
  );
}
