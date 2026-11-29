"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Cpu,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Wrench,
  Plus,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import CustomerPageHeader from "@/components/customer/CustomerPageHeader";
import { Modal } from "@/components/ui/Modal";
import type {
  StoredDispenserPlan,
  StoredDispenserPayment,
  DispenserCatalogModel,
} from "@/lib/dispenser-store";

export default function CustomerDispenserPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [plan, setPlan] = useState<StoredDispenserPlan | null>(null);
  const [payments, setPayments] = useState<StoredDispenserPayment[]>([]);
  const [catalog, setCatalog] = useState<DispenserCatalogModel[]>([]);

  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isFaultModalOpen, setIsFaultModalOpen] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  const [payAmount, setPayAmount] = useState("150");
  const [isPaying, setIsPaying] = useState(false);
  const [payError, setPayError] = useState("");

  const [faultType, setFaultType] = useState<string>("COOLING_FAILURE");
  const [faultDesc, setFaultDesc] = useState("");
  const [faultUrgency, setFaultUrgency] = useState<"LOW" | "NORMAL" | "HIGH">(
    "NORMAL"
  );
  const [isSubmittingFault, setIsSubmittingFault] = useState(false);
  const [faultError, setFaultError] = useState("");
  const [faultSuccess, setFaultSuccess] = useState("");

  const [selectedModel, setSelectedModel] = useState("Aquamaster Pro Hot/Cold");
  const [applyAddress, setApplyAddress] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [applyError, setApplyError] = useState("");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/customer/dispenser");
      if (res.ok) {
        const data = await res.json();
        setPlan(data.plan);
        setPayments(data.payments || []);
        setCatalog(data.catalog || []);
      }
    } catch (err) {
      console.error("Failed to load customer dispenser:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayError("");
    const amt = parseFloat(payAmount);
    if (isNaN(amt) || amt <= 0) {
      setPayError("Enter an amount greater than GH₵ 0.00");
      return;
    }
    if (plan && amt > plan.outstandingBalance) {
      setPayError(
        `Amount cannot exceed GH₵ ${plan.outstandingBalance.toFixed(2)}`
      );
      return;
    }

    setIsPaying(true);
    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const res = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amt,
          type: "DISPENSER_INSTALLMENT",
          planId: plan?.id,
          callbackUrl: `${origin}/customer/payment-callback`,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success || !data.authorizationUrl) {
        throw new Error(data.error || "Failed to start payment.");
      }

      window.location.href = data.authorizationUrl;
    } catch (err) {
      setPayError(
        err instanceof Error ? err.message : "Error connecting to payment."
      );
      setIsPaying(false);
    }
  };

  const handleFaultReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setFaultError("");
    if (!faultDesc || faultDesc.trim().length < 5) {
      setFaultError("Please describe the issue (at least 5 characters).");
      return;
    }

    setIsSubmittingFault(true);
    try {
      const res = await fetch("/api/customer/dispenser/report-fault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          issueType: faultType,
          description: faultDesc,
          urgency: faultUrgency,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit report.");
      }

      setFaultSuccess(data.message || "Issue reported. Support will reach out.");
      setIsFaultModalOpen(false);
      setFaultDesc("");
    } catch (err) {
      setFaultError(
        err instanceof Error ? err.message : "Error submitting report."
      );
    } finally {
      setIsSubmittingFault(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyError("");
    if (!applyAddress.trim()) {
      setApplyError("Please enter your delivery address.");
      return;
    }
    setIsApplying(true);
    try {
      const res = await fetch("/api/customer/dispenser/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modelName: selectedModel,
          deliveryAddressText: applyAddress.trim(),
          paymentMethod: "MOBILE_MONEY",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to apply for dispenser.");
      }

      setIsApplyModalOpen(false);
      await loadData();
    } catch (err) {
      setApplyError(
        err instanceof Error ? err.message : "Error applying for dispenser."
      );
    } finally {
      setIsApplying(false);
    }
  };

  const paidPct = plan
    ? Math.min(
        100,
        Math.round(
          ((plan.totalCost - plan.outstandingBalance) /
            Math.max(1, plan.totalCost)) *
            100
        )
      )
    : 0;

  return (
    <AppLayout role="CUSTOMER">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <CustomerPageHeader
          title="Dispensers"
          subtitle={
            plan
              ? `${plan.modelName} · ${
                  plan.isFullyPaid ? "Owned" : "Rent-to-Own"
                }`
              : "Manage your water dispenser & payments"
          }
          backHref="/customer"
          rightElement={
            <button
              type="button"
              onClick={() => setIsApplyModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-bold bg-[#FF9500] dark:bg-[#FF9F0A] text-white hover:opacity-90 transition cursor-pointer"
            >
              <Plus className="size-4" />
              Get Plan
            </button>
          }
        />

        {faultSuccess && (
          <div className="bg-[#34C759]/12 text-[#248A3D] dark:text-[#30D158] px-4 py-3 rounded-2xl text-[13.5px] font-semibold flex items-center justify-between">
            <span>{faultSuccess}</span>
            <button
              type="button"
              onClick={() => setFaultSuccess("")}
              className="font-bold ml-3 cursor-pointer"
            >
              Close
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-4">
            <div className="h-48 rounded-3xl bg-white dark:bg-[#1C1C1E] animate-pulse" />
            <div className="h-36 rounded-3xl bg-white dark:bg-[#1C1C1E] animate-pulse" />
          </div>
        ) : !plan ? (
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-8 text-center shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none space-y-4">
            <div className="size-16 rounded-full bg-[#FF9500]/12 flex items-center justify-center mx-auto">
              <Cpu className="size-8 text-[#FF9500] dark:text-[#FF9F0A]" />
            </div>
            <div>
              <h2 className="text-[20px] font-extrabold text-[#1C1C1E] dark:text-white">
                No Active Dispenser Plan
              </h2>
              <p className="text-[13.5px] text-[#8E8E93] mt-1 max-w-md mx-auto">
                Get a hot &amp; cold water dispenser with flexible monthly
                installments.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsApplyModalOpen(true)}
              className="px-6 py-3 rounded-full text-[14px] font-bold bg-[#FF9500] dark:bg-[#FF9F0A] text-white hover:opacity-90 transition cursor-pointer"
            >
              Apply for a Dispenser
            </button>
          </div>
        ) : (
          <>
            {plan.waterLevelPercent < 15 && (
              <div className="bg-[#FF9500]/12 text-[#C93400] dark:text-[#FF9F0A] px-4 py-3.5 rounded-2xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-[13.5px] font-semibold">
                  <AlertTriangle className="size-5 shrink-0" />
                  <span>
                    Water level is low ({plan.waterLevelPercent}%). Time for a
                    refill!
                  </span>
                </div>
                <Link
                  href="/customer/order?type=refill"
                  className="px-3.5 py-1.5 rounded-full text-[12px] font-bold bg-[#FF9500] text-white shrink-0"
                >
                  Order Refill
                </Link>
              </div>
            )}

            {/* Main Dispenser Hero Card */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 bg-white dark:bg-[#1C1C1E] rounded-3xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col sm:flex-row items-center gap-6">
                <div className="relative size-36 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3 shrink-0 overflow-hidden">
                  <Image
                    src="/images/product/fnet-smart-dispenser.jpg"
                    alt={plan.modelName}
                    fill
                    sizes="144px"
                    className="object-contain p-2"
                  />
                </div>

                <div className="flex-1 w-full space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[18px] font-extrabold text-[#1C1C1E] dark:text-white">
                      {plan.modelName}
                    </h2>
                    <span
                      className={`px-3 py-1 rounded-full text-[11.5px] font-bold ${
                        plan.isFullyPaid
                          ? "bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]"
                          : "bg-[#FF9500]/15 text-[#C93400] dark:text-[#FF9F0A]"
                      }`}
                    >
                      {plan.isFullyPaid ? "Paid Off" : "Active Plan"}
                    </span>
                  </div>

                  <div>
                    <div className="flex justify-between text-[12.5px] mb-1.5">
                      <span className="font-semibold text-[#8E8E93]">
                        Ownership Progress
                      </span>
                      <span className="font-bold text-[#1C1C1E] dark:text-white">
                        {paidPct}%
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${paidPct}%` }}
                        transition={{ duration: 0.75 }}
                        className="h-full rounded-full bg-gradient-to-r from-[#FF9500] to-[#34C759]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {!plan.isFullyPaid && (
                      <button
                        type="button"
                        onClick={() => setIsPayModalOpen(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-[13px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition cursor-pointer"
                      >
                        <CreditCard className="size-4" />
                        Pay Installment
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsFaultModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-[13px] font-bold bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white hover:opacity-85 transition cursor-pointer"
                    >
                      <Wrench className="size-4 text-[#FF9500]" />
                      Report Issue
                    </button>
                  </div>
                </div>
              </div>

              {/* Balance & Water Level Card */}
              <div className="lg:col-span-5 bg-white dark:bg-[#1C1C1E] rounded-3xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[12px] font-bold uppercase tracking-wider text-[#8E8E93]">
                      Balance Left
                    </p>
                    <p className="text-[28px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums mt-0.5">
                      GH₵ {plan.outstandingBalance.toFixed(2)}
                    </p>
                  </div>
                  <div className="size-12 rounded-2xl bg-[#30B0C7]/12 flex items-center justify-center">
                    <Droplets className="size-6 text-[#30B0C7] dark:text-[#64D2FF]" />
                  </div>
                </div>

                <div className="pt-3 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between text-[13px]">
                  <span className="text-[#8E8E93]">Water Level</span>
                  <span className="font-bold text-[#30B0C7] dark:text-[#64D2FF]">
                    {plan.waterLevelPercent}% full
                  </span>
                </div>
              </div>
            </div>

            {/* Payment History */}
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
              <h3 className="text-[17px] font-extrabold text-[#1C1C1E] dark:text-white mb-4">
                Payment History
              </h3>
              {payments.length === 0 ? (
                <p className="text-[13.5px] text-[#8E8E93] py-4 text-center">
                  No dispenser payments recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                  {payments.map((p) => (
                    <div
                      key={p.id}
                      className="py-3.5 flex items-center justify-between gap-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-full bg-[#34C759]/12 flex items-center justify-center">
                          <CheckCircle2 className="size-4 text-[#34C759]" />
                        </div>
                        <div>
                          <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white">
                            Installment Payment
                          </p>
                          <p className="text-[12px] text-[#8E8E93]">
                            {new Date(p.paidAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span className="text-[14.5px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums">
                        GH₵ {p.amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* Pay Installment Modal */}
        <Modal
          isOpen={isPayModalOpen}
          onClose={() => setIsPayModalOpen(false)}
          title="Pay Dispenser Installment"
        >
          <form onSubmit={handlePayment} className="space-y-4">
            {payError && (
              <div className="p-3 rounded-2xl bg-[#FF3B30]/12 text-[#FF3B30] text-[13px] font-semibold">
                {payError}
              </div>
            )}
            <div>
              <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                Amount (GH₵)
              </label>
              <input
                type="number"
                step="0.01"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[15px] font-bold text-[#1C1C1E] dark:text-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isPaying}
              className="w-full py-3 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white text-[14px] font-bold cursor-pointer disabled:opacity-50"
            >
              {isPaying ? "Connecting..." : "Pay Now"}
            </button>
          </form>
        </Modal>

        {/* Report Issue Modal */}
        <Modal
          isOpen={isFaultModalOpen}
          onClose={() => setIsFaultModalOpen(false)}
          title="Report Dispenser Issue"
        >
          <form onSubmit={handleFaultReport} className="space-y-4">
            {faultError && (
              <div className="p-3 rounded-2xl bg-[#FF3B30]/12 text-[#FF3B30] text-[13px] font-semibold">
                {faultError}
              </div>
            )}
            <div>
              <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                Issue Type
              </label>
              <select
                value={faultType}
                onChange={(e) => setFaultType(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white focus:outline-none"
              >
                <option value="COOLING_FAILURE">Not Cooling</option>
                <option value="HEATING_FAILURE">Not Heating</option>
                <option value="LEAKAGE">Water Leak</option>
                <option value="SENSOR_FAULT">Sensor / Display Issue</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                Urgency
              </label>
              <div className="flex gap-2">
                {(["LOW", "NORMAL", "HIGH"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setFaultUrgency(u)}
                    className={`flex-1 py-2 rounded-full text-[12.5px] font-bold cursor-pointer ${
                      faultUrgency === u
                        ? "bg-[#FF9500] text-white"
                        : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#636366] dark:text-[#AEAEB2]"
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                Description
              </label>
              <textarea
                rows={3}
                value={faultDesc}
                onChange={(e) => setFaultDesc(e.target.value)}
                placeholder="Tell us what happened..."
                className="w-full px-4 py-3 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmittingFault}
              className="w-full py-3 rounded-full bg-[#FF9500] text-white text-[14px] font-bold cursor-pointer disabled:opacity-50"
            >
              {isSubmittingFault ? "Sending..." : "Send Report"}
            </button>
          </form>
        </Modal>

        {/* Apply Modal */}
        <Modal
          isOpen={isApplyModalOpen}
          onClose={() => setIsApplyModalOpen(false)}
          title="Apply for a Dispenser"
        >
          <form onSubmit={handleApply} className="space-y-4">
            {applyError && (
              <div className="p-3 rounded-2xl bg-[#FF3B30]/12 text-[#FF3B30] text-[13px] font-semibold">
                {applyError}
              </div>
            )}
            <div>
              <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                Model
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white focus:outline-none"
              >
                {catalog.length > 0 ? (
                  catalog.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name}
                    </option>
                  ))
                ) : (
                  <option value="Aquamaster Pro Hot/Cold">
                    Aquamaster Pro Hot/Cold
                  </option>
                )}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                Delivery Address
              </label>
              <input
                type="text"
                required
                value={applyAddress}
                onChange={(e) => setApplyAddress(e.target.value)}
                placeholder="Street, house number, or landmark"
                className="w-full px-4 py-3 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isApplying}
              className="w-full py-3 rounded-full bg-[#FF9500] text-white text-[14px] font-bold cursor-pointer disabled:opacity-50"
            >
              {isApplying ? "Submitting..." : "Submit Application"}
            </button>
          </form>
        </Modal>
      </motion.div>
    </AppLayout>
  );
}
