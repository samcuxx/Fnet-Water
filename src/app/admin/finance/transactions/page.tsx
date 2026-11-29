"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Wallet, CheckCircle2, Clock } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

interface TransactionRecord {
  id: string;
  reference?: string;
  customerName?: string;
  amountGHS: number;
  channel: string;
  type?: string;
  status: string;
  createdAt?: string;
}

type ChannelFilter = "ALL" | "PAYSTACK" | "CASH" | "MOMO";

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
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

  const totals = useMemo(() => {
    let paystack = 0;
    let cash = 0;
    let momo = 0;
    transactions.forEach((t) => {
      const amt = Number(t.amountGHS || 0);
      const ch = (t.channel || "").toUpperCase();
      if (ch.includes("PAYSTACK")) paystack += amt;
      else if (ch.includes("CASH")) cash += amt;
      else momo += amt;
    });
    const total = Math.max(paystack + cash + momo, 1);
    return { paystack, cash, momo, sum: paystack + cash + momo, total };
  }, [transactions]);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (channel !== "ALL" && !(t.channel || "").toUpperCase().includes(channel)) {
        return false;
      }
      const q = search.trim().toLowerCase();
      if (q) {
        const hay = `${t.customerName || ""} ${t.reference || ""} ${t.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, channel, search]);

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="Transactions"
          subtitle="Payments & revenue channels"
          backHref="/admin"
        />

        {loading ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3 animate-pulse">
            <div className="flex items-center justify-between">
              <div className="h-3 w-28 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="h-4 w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="flex gap-4">
              <div className="h-3 w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="h-3 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="h-3 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                Payment Volume
              </span>
              <span className="text-[16px] font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                GHS {totals.sum.toLocaleString()}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden flex">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(totals.paystack / totals.total) * 100}%` }}
                transition={{ duration: 0.6 }}
                className="h-full bg-[#0A84FF]"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(totals.cash / totals.total) * 100}%` }}
                transition={{ duration: 0.6, delay: 0.08 }}
                className="h-full bg-[#34C759]"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(totals.momo / totals.total) * 100}%` }}
                transition={{ duration: 0.6, delay: 0.16 }}
                className="h-full bg-[#FF9500]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#8E8E93]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0A84FF]" />
                Paystack: GHS {totals.paystack.toLocaleString()}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#34C759]" />
                Cash: GHS {totals.cash.toLocaleString()}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#FF9500]" />
                MoMo: GHS {totals.momo.toLocaleString()}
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
              placeholder="Search customer or reference..."
              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white dark:bg-[#1C1C1E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(["ALL", "PAYSTACK", "CASH", "MOMO"] as const).map((ch) => (
              <button
                key={ch}
                onClick={() => setChannel(ch)}
                className={`px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors ${
                  channel === ch
                    ? "bg-[#34C759] text-white"
                    : "bg-white dark:bg-[#1C1C1E] text-[#8E8E93]"
                }`}
              >
                {ch === "ALL" ? "All" : ch}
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
              const paid = tx.status === "SUCCESS" || tx.status === "PAID" || tx.status === "COMPLETED";
              return (
                <div
                  key={tx.id}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                        paid
                          ? "bg-[#34C759]/12 text-[#34C759]"
                          : "bg-[#FF9500]/12 text-[#FF9500]"
                      }`}
                    >
                      {paid ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Clock className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                        {tx.customerName || tx.reference || tx.id}
                      </p>
                      <p className="text-[12.5px] text-[#8E8E93] truncate">
                        {tx.channel} {tx.type ? `· ${tx.type}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                      GHS {Number(tx.amountGHS || 0).toLocaleString()}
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
