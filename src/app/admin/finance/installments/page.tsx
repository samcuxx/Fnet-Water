"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, CreditCard, CheckCircle2 } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import type { StoredDispenserPlan } from "@/lib/dispenser-store";

export default function AdminInstallmentsPage() {
  const [plans, setPlans] = useState<StoredDispenserPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadPlans = useCallback(async () => {
    try {
      const res = await fetch("/api/manager/dispensers/iot", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (json?.success && Array.isArray(json.data)) {
        setPlans(json.data);
      }
    } catch {
      // keep existing
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return plans;
    return plans.filter(
      (p) =>
        p.serialNumber.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q) ||
        p.customerPhone.includes(q)
    );
  }, [plans, search]);

  const activeCount = plans.filter((p) => !p.isFullyPaid).length;
  const paidCount = plans.filter((p) => p.isFullyPaid).length;
  const repaidGHS = plans.reduce((acc, p) => acc + (p.amountPaid || 0), 0);
  const paidPct = plans.length > 0 ? Math.round((paidCount / plans.length) * 100) : 0;

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="Installments"
          subtitle="Dispenser payment plans"
          backHref="/admin"
        />

        {loading ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 h-[116px] animate-pulse flex flex-col justify-between">
            <div className="h-3.5 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="h-3 w-52 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
          </div>
        ) : (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                Plan Repayment
              </span>
              <span className="text-[15px] font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                GHS {repaidGHS.toLocaleString()} collected
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${paidPct}%` }}
                transition={{ duration: 0.6 }}
                className="h-full bg-[#34C759] rounded-full"
              />
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#8E8E93]">
              <span>{activeCount} Active Plans</span>
              <span>{paidCount} Fully Paid</span>
            </div>
          </div>
        )}

        <div className="relative">
          <Search className="w-4 h-4 text-[#8E8E93] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search serial number, customer, phone..."
            className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white dark:bg-[#1C1C1E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none"
          />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-pulse">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <div className="h-4 w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="h-3 w-44 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                  <div className="h-6 w-16 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <div className="h-3 w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="h-3 w-28 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center">
            <CreditCard className="w-8 h-8 text-[#8E8E93] mx-auto mb-2" />
            <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
              No matching installment plans
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map((plan) => {
              const total = Math.max(plan.totalCost || 1, 1);
              const pct = Math.min(100, Math.round((plan.amountPaid / total) * 100));
              return (
                <div
                  key={plan.id}
                  className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white truncate">
                        {plan.customerName}
                      </p>
                      <p className="text-[12.5px] text-[#8E8E93] truncate">
                        {plan.serialNumber} · {plan.customerPhone}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                        plan.isFullyPaid
                          ? "bg-[#34C759]/12 text-[#34C759]"
                          : "bg-[#FF9500]/12 text-[#FF9500]"
                      }`}
                    >
                      {plan.isFullyPaid && <CheckCircle2 className="w-3 h-3" />}
                      {plan.isFullyPaid ? "Paid Off" : "Active"}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[12px] text-[#8E8E93]">
                      <span>GHS {plan.amountPaid.toLocaleString()} paid</span>
                      <span className="font-semibold text-[#1C1C1E] dark:text-white tabular-nums">
                        {pct}% of GHS {total.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
                      <div
                        className="h-full bg-[#34C759] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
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
