"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  CreditCard,
  CheckCircle2,
  ChevronRight,
  X,
  Phone,
  MapPin,
  Calendar,
  Droplets,
  Receipt,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import CompactRingStrip from "@/components/ui/CompactRingStrip";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import type {
  StoredDispenserPlan,
  StoredDispenserPayment,
} from "@/lib/dispenser-store";

type PlanWithPayments = StoredDispenserPlan & {
  payments?: StoredDispenserPayment[];
};

type PlanFilter = "ALL" | "ACTIVE" | "PAID";

export default function AdminInstallmentsPage() {
  const [plans, setPlans] = useState<PlanWithPayments[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<PlanFilter>("ALL");
  const [selectedPlan, setSelectedPlan] = useState<PlanWithPayments | null>(null);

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

  useEffect(() => {
    if (!selectedPlan) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedPlan(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPlan]);

  const filtered = useMemo(() => {
    return plans.filter((p) => {
      if (filter === "ACTIVE" && p.isFullyPaid) return false;
      if (filter === "PAID" && !p.isFullyPaid) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        p.serialNumber.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q) ||
        p.customerPhone.includes(q) ||
        p.modelName.toLowerCase().includes(q)
      );
    });
  }, [plans, search, filter]);

  const activeCount = plans.filter((p) => !p.isFullyPaid).length;
  const paidCount = plans.filter((p) => p.isFullyPaid).length;
  const repaidGHS = plans.reduce((acc, p) => acc + (p.amountPaid || 0), 0);
  const paidPct = plans.length > 0 ? Math.round((paidCount / plans.length) * 100) : 0;
  const planPagination = usePagination(filtered, 20);

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="Installments"
          subtitle="Dispenser payment plans & history"
          backHref="/admin"
        />

        <CompactRingStrip
          title="Payments Collected"
          subtitle={`GHS ${repaidGHS.toLocaleString()} collected`}
          percent={paidPct}
          ringColor="#34C759"
          loading={loading}
          chips={[
            { label: "Active", value: activeCount, color: "#FF9500" },
            { label: "Paid Off", value: paidCount, color: "#34C759" },
          ]}
        />

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8E8E93] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search serial number, customer, phone..."
              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white dark:bg-[#1C1C1E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(
              [
                { id: "ALL", label: "All Plans" },
                { id: "ACTIVE", label: "Active" },
                { id: "PAID", label: "Paid Off" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  filter === item.id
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
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {planPagination.paginatedItems.map((plan) => {
              const total = Math.max(plan.totalCost || 1, 1);
              const pct = Math.min(100, Math.round((plan.amountPaid / total) * 100));
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlan(plan)}
                  className="text-left rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3 hover:scale-[1.005] active:scale-[0.99] transition cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white truncate">
                        {plan.customerName}
                      </p>
                      <p className="text-[12.5px] text-[#8E8E93] truncate">
                        {plan.modelName} · {plan.serialNumber}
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
                      <span>
                        GHS {plan.amountPaid.toLocaleString()} paid (
                        {plan.installmentsPaidCount}/{plan.totalInstallmentsCount})
                      </span>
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

                  <div className="flex items-center justify-between pt-1 text-[12px] text-[#0A84FF] font-semibold">
                    <span>
                      Monthly Due: GHS {plan.monthlyDue.toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      View Details
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
            </div>
            <DataPagination
              page={planPagination.page}
              totalPages={planPagination.totalPages}
              totalItems={planPagination.totalItems}
              startItem={planPagination.startItem}
              endItem={planPagination.endItem}
              pageSize={planPagination.pageSize}
              onPageChange={planPagination.setPage}
              onPageSizeChange={planPagination.setPageSize}
              itemLabel="installment plans"
            />
          </div>
        )}

        {/* Installment Plan Details Modal */}
        {selectedPlan && (
          <div
            onClick={() => setSelectedPlan(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 backdrop-blur-sm p-3 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 sm:p-6 space-y-5 max-h-[88dvh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-[19px] font-bold text-[#1C1C1E] dark:text-white truncate">
                      {selectedPlan.customerName}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        selectedPlan.isFullyPaid
                          ? "bg-[#34C759]/12 text-[#34C759]"
                          : "bg-[#FF9500]/12 text-[#FF9500]"
                      }`}
                    >
                      {selectedPlan.isFullyPaid ? "Paid Off" : "Active Plan"}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#8E8E93] mt-0.5">
                    {selectedPlan.modelName} · {selectedPlan.serialNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  className="w-8 h-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#8E8E93] shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Payment Progress inside Modal */}
              {(() => {
                const total = Math.max(1, selectedPlan.totalCost || selectedPlan.amountPaid + selectedPlan.outstandingBalance);
                const pct = Math.min(100, Math.round((selectedPlan.amountPaid / total) * 100));
                return (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#8E8E93]">Repayment Progress</span>
                      <span className="font-semibold text-[#1C1C1E] dark:text-white tabular-nums">
                        {pct}% of GHS {total.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
                      <div
                        className="h-full bg-[#34C759] rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })()}

              {/* Financial Breakdown */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3">
                  <span className="text-[11px] text-[#8E8E93] block">Total Cost</span>
                  <span className="text-[14px] font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                    GHS {selectedPlan.totalCost.toLocaleString()}
                  </span>
                </div>
                <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3">
                  <span className="text-[11px] text-[#8E8E93] block">Paid</span>
                  <span className="text-[14px] font-bold text-[#34C759] tabular-nums">
                    GHS {selectedPlan.amountPaid.toLocaleString()}
                  </span>
                </div>
                <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3">
                  <span className="text-[11px] text-[#8E8E93] block">Balance</span>
                  <span className="text-[14px] font-bold text-[#FF9500] tabular-nums">
                    GHS {selectedPlan.outstandingBalance.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Plan Metadata */}
              <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-4 space-y-2.5 text-[13px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#8E8E93] flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" />
                    Phone
                  </span>
                  <span className="font-semibold text-[#1C1C1E] dark:text-white">
                    {selectedPlan.customerPhone}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#8E8E93] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    Location
                  </span>
                  <span className="font-semibold text-[#1C1C1E] dark:text-white text-right truncate max-w-[220px]">
                    {selectedPlan.deliveryAddressText}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#8E8E93] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    Next Payment
                  </span>
                  <span className="font-semibold text-[#1C1C1E] dark:text-white">
                    {selectedPlan.isFullyPaid
                      ? "Completed"
                      : `${new Date(selectedPlan.nextPaymentDate).toLocaleDateString()} · GHS ${selectedPlan.monthlyDue}`}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#8E8E93] flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5 text-[#0A84FF]" />
                    Water Level
                  </span>
                  <span className="font-semibold text-[#1C1C1E] dark:text-white tabular-nums">
                    {selectedPlan.waterLevelPercent}% ·{" "}
                    {selectedPlan.isOnline ? "Online" : "Offline"}
                  </span>
                </div>
              </div>

              {/* Payment History */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#8E8E93] flex items-center gap-1.5">
                    <Receipt className="w-3.5 h-3.5" />
                    Payment History ({selectedPlan.payments?.length ?? 0})
                  </h4>
                  <span className="text-[12px] font-semibold text-[#8E8E93]">
                    {selectedPlan.installmentsPaidCount} /{" "}
                    {selectedPlan.totalInstallmentsCount} installments
                  </span>
                </div>

                {!selectedPlan.payments || selectedPlan.payments.length === 0 ? (
                  <p className="text-[13px] text-[#8E8E93] text-center py-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                    No payments recorded yet.
                  </p>
                ) : (
                  <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] divide-y divide-black/[0.05] dark:divide-white/[0.06] overflow-hidden">
                    {selectedPlan.payments.map((pay) => (
                      <div
                        key={pay.id}
                        className="px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                            {pay.referenceCode}
                          </p>
                          <p className="text-[11.5px] text-[#8E8E93]">
                            {pay.momoNetwork || pay.paymentMethod.replaceAll("_", " ")}{" "}
                            · {new Date(pay.paidAt).toLocaleDateString()}
                          </p>
                        </div>
                        <span className="text-[13.5px] font-bold text-[#34C759] tabular-nums shrink-0">
                          +GHS {pay.amount.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
