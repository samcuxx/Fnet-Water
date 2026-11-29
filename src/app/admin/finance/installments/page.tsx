"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import AppLayout from "@/components/layout/AppLayout";
import StatCard from "@/components/common/StatCard";
import Badge from "@/components/ui/badge/Badge";
import Input from "@/components/form/input/InputField";
import { SkeletonMetrics, SkeletonTable } from "@/components/ui/skeleton";
import { staggerContainer, fadeInUp, cardHoverMotion } from "@/lib/animations";
import type { StoredDispenserPlan } from "@/lib/dispenser-store";

export default function AdminInstallmentsPage() {
  const [plans, setPlans] = useState<StoredDispenserPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadPlans = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/manager/dispensers/iot");
      if (res.ok) {
        const d = await res.json();
        setPlans(d.data || []);
      }
    } catch (err) {
      console.error("Failed to load installment plans:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const filtered = plans.filter((p) =>
    p.serialNumber.toLowerCase().includes(search.toLowerCase()) ||
    p.customerName.toLowerCase().includes(search.toLowerCase()) ||
    p.customerPhone.includes(search)
  );

  const activePlansCount = plans.filter((p) => !p.isFullyPaid).length;
  const fullyPaidCount = plans.filter((p) => p.isFullyPaid).length;
  const totalRepaidAmount = plans.reduce((acc, p) => acc + p.amountPaid, 0);

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-100 dark:border-gray-800/80">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                Dispenser Installment Contracts
              </h1>
              <Badge color="primary" size="sm">
                Rent-to-Own Financing
              </Badge>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Active rent-to-own agreements, monthly installment schedules, and customer ownership transfers.
            </p>
          </div>
        </div>

        {/* 4 Metric Cards */}
        {isLoading ? (
          <SkeletonMetrics count={4} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Active Contracts"
              value={activePlansCount}
              subtitle="Under repayment schedule"
              c1="#4299e1"
              c2="#2b6cb0"
              icon={
                <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                </svg>
              }
            />
            <StatCard
              title="Customer Owned"
              value={fullyPaidCount}
              subtitle="100% paid off contracts"
              c1="#48bb78"
              c2="#2f855a"
              valueClassName="text-emerald-600 dark:text-emerald-400"
              icon={
                <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              }
            />
            <StatCard
              title="Total Repaid"
              value={`GH₵ ${totalRepaidAmount.toFixed(2)}`}
              subtitle="Collected installment capital"
              c1="#9f7aea"
              c2="#6b46c1"
              valueClassName="text-purple-600 dark:text-purple-400"
              icon={
                <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10.75 2.75a.75.75 0 00-1.5 0v1.087a4.5 4.5 0 00-2.42 1.343.75.75 0 101.06 1.06 3 3 0 012.86-.74v4.54a4.5 4.5 0 00-2.42 1.343.75.75 0 101.06 1.06 3 3 0 011.5-.477v1.134a.75.75 0 001.5 0v-1.087a4.5 4.5 0 002.42-1.343.75.75 0 10-1.06-1.06 3 3 0 01-2.86.74v-4.54a4.5 4.5 0 002.42-1.343.75.75 0 10-1.06-1.06 3 3 0 01-1.5.477V2.75z" />
                </svg>
              }
            />
            <StatCard
              title="Default Rate"
              value="0.0%"
              subtitle="Zero contract defaults"
              c1="#38b2ac"
              c2="#285e61"
              valueClassName="text-cyan-600 dark:text-cyan-400"
              icon={
                <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              }
            />
          </div>
        )}

        {/* Search */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <Input
            type="text"
            placeholder="Search by serial, customer name, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-72 text-xs"
          />
          <span className="text-xs text-gray-500">
            {filtered.length} installment contracts
          </span>
        </div>

        {/* Contracts Table */}
        {isLoading ? (
          <SkeletonTable rows={5} columns={7} />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden rounded-xl border border-gray-100 dark:border-gray-800/80 bg-white dark:bg-gray-900/70 shadow-sm"
          >
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-gray-500 font-semibold bg-gray-50/50 dark:bg-gray-800/50">
                  <th className="py-3 px-4">Dispenser Serial</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Model Name</th>
                  <th className="py-3 px-4">Financial Progress</th>
                  <th className="py-3 px-4">Monthly Rate</th>
                  <th className="py-3 px-4">Next Payment Due</th>
                  <th className="py-3 px-4 text-right">Contract Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-gray-900 dark:text-white">
                      {p.serialNumber}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-gray-800 dark:text-gray-200 block">
                        {p.customerName}
                      </span>
                      <span className="text-[11px] text-gray-400 font-mono">{p.customerPhone}</span>
                    </td>
                    <td className="py-3 px-4 text-gray-700 dark:text-gray-300">
                      {p.modelName}
                    </td>
                    <td className="py-3 px-4">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-emerald-600 font-bold">GH₵ {p.amountPaid.toFixed(2)}</span>
                          <span className="text-gray-400">/ GH₵ {p.totalCost.toFixed(2)}</span>
                        </div>
                        <div className="w-28 bg-gray-100 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${p.isFullyPaid ? "bg-emerald-500" : "bg-[#0055a4]"}`}
                            style={{ width: `${Math.min(100, (p.amountPaid / p.totalCost) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">
                      GH₵ {p.monthlyDue.toFixed(2)} / mo
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                      {p.isFullyPaid
                        ? "Paid Off"
                        : new Date(p.nextPaymentDate).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {p.isFullyPaid ? (
                        <Badge color="success" size="sm">
                          Customer Owned
                        </Badge>
                      ) : (
                        <Badge color="info" size="sm">
                          Active ({p.installmentsPaidCount}/{p.totalInstallmentsCount})
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
