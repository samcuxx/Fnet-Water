"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Wallet, Droplets, Cpu } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

interface TransactionRecord {
  id: string;
  reference?: string;
  orderNumber?: string;
  customerName?: string;
  amount?: number;
  amountGHS?: number;
  channel: string;
  type: string;
  status: string;
  createdAt?: string;
}

type SourceFilter = "ALL" | "WATER" | "DISPENSER";
type ChannelFilter = "ALL" | "MOMO" | "CARD" | "CASH";

function isDispenserTx(type?: string) {
  return type === "DISPENSER_INSTALLMENT" || type === "DISPENSER_DEPOSIT";
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [source, setSource] = useState<SourceFilter>("ALL");
  const [channel, setChannel] = useState<ChannelFilter>("ALL");

  const loadTransactions = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/transactions", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (json?.success && Array.isArray(json.transactions)) {
        setTransactions(json.transactions);
      }
    } catch {
      // keep existing
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const breakdown = useMemo(() => {
    let waterGHS = 0;
    let dispenserGHS = 0;
    let waterCount = 0;
    let dispenserCount = 0;

    transactions.forEach((t) => {
      const amt = Number(t.amount ?? t.amountGHS ?? 0);
      if (isDispenserTx(t.type)) {
        dispenserGHS += amt;
        dispenserCount += 1;
      } else {
        waterGHS += amt;
        waterCount += 1;
      }
    });

    const totalSum = waterGHS + dispenserGHS;
    const totalDenom = Math.max(totalSum, 1);
    return {
      waterGHS,
      dispenserGHS,
      waterCount,
      dispenserCount,
      totalSum,
      waterPct: Math.round((waterGHS / totalDenom) * 100),
      dispenserPct: Math.round((dispenserGHS / totalDenom) * 100),
    };
  }, [transactions]);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const dispenser = isDispenserTx(t.type);
      if (source === "WATER" && dispenser) return false;
      if (source === "DISPENSER" && !dispenser) return false;

      const ch = (t.channel || "").toUpperCase();
      if (channel === "MOMO" && !ch.includes("MOMO") && !ch.includes("TELECEL") && !ch.includes("AT_")) {
        return false;
      }
      if (channel === "CARD" && !ch.includes("CARD")) return false;
      if (channel === "CASH" && !ch.includes("CASH")) return false;

      const q = search.trim().toLowerCase();
      if (q) {
        const hay = `${t.customerName || ""} ${t.reference || ""} ${t.orderNumber || ""} ${t.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, source, channel, search]);

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="Transactions"
          subtitle="Water products vs dispenser installments"
          backHref="/admin"
        />

        {/* Revenue Source Split Visual */}
        {loading ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3 animate-pulse">
            <div className="flex items-center justify-between">
              <div className="h-3 w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="h-4 w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="flex gap-4">
              <div className="h-3 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="h-3 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                Payment Source Breakdown
              </span>
              <span className="text-[16px] font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                GHS {breakdown.totalSum.toLocaleString()}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden flex">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${breakdown.waterPct}%` }}
                transition={{ duration: 0.6 }}
                className="h-full bg-[#0A84FF]"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${breakdown.dispenserPct}%` }}
                transition={{ duration: 0.6, delay: 0.08 }}
                className="h-full bg-[#AF52DE]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#8E8E93]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0A84FF]" />
                Water Products: <strong className="text-[#1C1C1E] dark:text-white">GHS {breakdown.waterGHS.toLocaleString()}</strong> ({breakdown.waterCount})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#AF52DE]" />
                Dispenser Installments: <strong className="text-[#1C1C1E] dark:text-white">GHS {breakdown.dispenserGHS.toLocaleString()}</strong> ({breakdown.dispenserCount})
              </span>
            </div>
          </div>
        )}

        {/* Source Segmented Filter */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white dark:bg-[#1C1C1E] max-w-md">
          {(
            [
              { id: "ALL", label: "All Payments" },
              { id: "WATER", label: "Water Products" },
              { id: "DISPENSER", label: "Dispensers" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSource(item.id)}
              className={`h-9 rounded-full text-[12.5px] font-bold transition cursor-pointer ${
                source === item.id
                  ? item.id === "DISPENSER"
                    ? "bg-[#AF52DE] text-white"
                    : "bg-[#0A84FF] text-white"
                  : "text-[#8E8E93]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Search + Channel Pills */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8E8E93] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, order or reference..."
              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white dark:bg-[#1C1C1E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(["ALL", "MOMO", "CARD", "CASH"] as const).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannel(ch)}
                className={`px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  channel === ch
                    ? "bg-[#34C759] text-white"
                    : "bg-white dark:bg-[#1C1C1E] text-[#8E8E93]"
                }`}
              >
                {ch === "ALL" ? "All Channels" : ch}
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
                    <div className="h-3 w-44 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                </div>
                <div className="h-5 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center">
            <Wallet className="w-8 h-8 text-[#8E8E93] mx-auto mb-2" />
            <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
              No matching transactions
            </p>
          </div>
        ) : (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
            {filtered.map((tx) => {
              const dispenser = isDispenserTx(tx.type);
              const amt = Number(tx.amount ?? tx.amountGHS ?? 0);
              const paid =
                tx.status === "PAID" ||
                tx.status === "SUCCESS" ||
                tx.status === "COMPLETED";

              return (
                <div
                  key={tx.id}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                        dispenser
                          ? "bg-[#AF52DE]/12 text-[#AF52DE]"
                          : "bg-[#0A84FF]/12 text-[#0A84FF]"
                      }`}
                    >
                      {dispenser ? (
                        <Cpu className="w-5 h-5" />
                      ) : (
                        <Droplets className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                          {tx.customerName || tx.reference || tx.id}
                        </p>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                            dispenser
                              ? "bg-[#AF52DE]/12 text-[#AF52DE]"
                              : "bg-[#0A84FF]/12 text-[#0A84FF]"
                          }`}
                        >
                          {dispenser ? "Dispenser Plan" : "Water Product"}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-[#8E8E93] truncate">
                        {tx.channel.replaceAll("_", " ")} ·{" "}
                        {tx.orderNumber || tx.reference || tx.id}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                      GHS {amt.toLocaleString()}
                    </p>
                    <p
                      className={`text-[11px] font-semibold ${
                        paid ? "text-[#34C759]" : "text-[#FF9500]"
                      }`}
                    >
                      {tx.status}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
