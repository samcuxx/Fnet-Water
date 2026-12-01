"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import {
  MapPin,
  BarChart3,
  Bell,
  User,
  Phone,
  Truck,
  CheckCircle2,
  Navigation,
  ChevronRight,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import DriverPageHeader from "@/components/driver/DriverPageHeader";
import DriverVisualHub from "@/components/driver/DriverVisualHub";
import Modal from "@/components/ui/Modal";
import type { DeliveryStop } from "@/lib/dispatch-store";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function DriverDashboardPage() {
  const { data: session } = useSession();
  const [stops, setStops] = useState<DeliveryStop[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [isExchangeModalOpen, setIsExchangeModalOpen] = useState(false);
  const [activeStop, setActiveStop] = useState<DeliveryStop | null>(null);
  const [filledDelivered, setFilledDelivered] = useState(4);
  const [emptyCollected, setEmptyCollected] = useState(4);
  const [damagedCount, setDamagedCount] = useState(0);
  const [cashCollected, setCashCollected] = useState(0);
  const [remittedCashTotal, setRemittedCashTotal] = useState(0);
  const [customerNotes, setCustomerNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadDriverStops = useCallback(async () => {
    try {
      const [res, walletRes] = await Promise.all([
        fetch("/api/driver/stops", { cache: "no-store" }),
        fetch("/api/driver/wallet", { cache: "no-store" }),
      ]);
      const data = await res.json();
      if (data.success && data.stops) {
        setStops(data.stops);
      }
      const walletData = await walletRes.json().catch(() => null);
      if (walletData?.success && walletData.wallet) {
        setRemittedCashTotal(Number(walletData.wallet.totalRemittedGHS ?? 0));
      }
    } catch (err) {
      console.error("Failed to load driver stops:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDriverStops();
    const timer = setInterval(loadDriverStops, 6000);
    const onFocus = () => loadDriverStops();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadDriverStops]);

  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  const handleStartDelivery = async (stop: DeliveryStop) => {
    try {
      const res = await fetch("/api/driver/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: stop.orderId }),
      });
      const data = await res.json();
      if (data.success) {
        setStops((prev) =>
          prev.map((s) =>
            s.orderId === stop.orderId
              ? { ...s, status: "OUT_FOR_DELIVERY" }
              : s
          )
        );
        setFeedback({
          type: "success",
          text: `Heading to ${stop.customerName}.`,
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Network error occurred." });
    }
  };

  const openExchangeModal = (stop: DeliveryStop) => {
    setActiveStop(stop);
    setFilledDelivered(stop.bottlesDelivering);
    setEmptyCollected(stop.expectedEmpty);
    setDamagedCount(0);
    setCashCollected(stop.paymentMethod === "CASH_ON_DELIVERY" ? stop.amount : 0);
    setCustomerNotes("Handed to customer in person");
    setIsExchangeModalOpen(true);
  };

  const handleSubmitExchange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStop) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/driver/exchange", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: activeStop.orderId,
          filledDelivered,
          emptyCollected,
          damagedCount,
          cashCollected,
          customerNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({
          type: "error",
          text: data.message || "Failed to finish delivery.",
        });
        setIsSubmitting(false);
        return;
      }

      setStops((prev) =>
        prev.map((s) => (s.orderId === activeStop.orderId ? data.stop : s))
      );
      setIsExchangeModalOpen(false);
      setFeedback({
        type: "success",
        text: `Delivery done! ${filledDelivered} delivered, ${emptyCollected} empties collected.`,
      });
    } catch {
      setFeedback({ type: "error", text: "Network error occurred." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const driverName = session?.user?.name || "Driver";
  const firstName = driverName.split(" ")[0];

  const activeStops = stops.filter((s) => s.status !== "DELIVERED");
  const completedStops = stops.filter((s) => s.status === "DELIVERED");
  const nextStop =
    activeStops.find((s) => s.status === "OUT_FOR_DELIVERY") ||
    activeStops[0] ||
    null;

  const bottlesDelivered = completedStops.reduce(
    (acc, s) => acc + s.bottlesDelivering,
    0
  );
  const emptyCollectedTotal = completedStops.reduce(
    (acc, s) => acc + (s.expectedEmpty ?? 0),
    0
  );
  const grossCashCollected = completedStops
    .filter((s) => s.paymentMethod === "CASH_ON_DELIVERY")
    .reduce((acc, s) => acc + s.amount, 0);
  const cashCollectedTotal = Math.max(0, grossCashCollected - remittedCashTotal);

  return (
    <AppLayout role="DRIVER">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <DriverPageHeader
          showBrand
          title={`${getGreeting()}, ${firstName}`}
          subtitle={
            activeStops.length > 0
              ? `${activeStops.length} ${
                  activeStops.length === 1 ? "stop" : "stops"
                } left today`
              : "All stops completed today"
          }
        />

        {feedback && (
          <div
            className={`px-4 py-3 rounded-2xl text-[13.5px] font-semibold flex items-center justify-between ${
              feedback.type === "success"
                ? "bg-[#34C759]/12 text-[#248A3D] dark:text-[#30D158]"
                : "bg-[#FF3B30]/12 text-[#FF3B30]"
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="font-bold ml-3 cursor-pointer"
            >
              Close
            </button>
          </div>
        )}

        {/* Editorial Shift Cash Strip directly on canvas (no card box) */}
        {loading ? (
          <div className="pt-1 space-y-4 animate-pulse">
            <div className="flex items-center justify-between">
              <div className="h-3 w-20 rounded-full bg-black/[0.08] dark:bg-white/[0.1]" />
              <div className="h-5 w-16 rounded-full bg-black/[0.08] dark:bg-white/[0.1]" />
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <div className="h-9 w-44 rounded-2xl bg-black/[0.08] dark:bg-white/[0.1]" />
              <div className="h-4 w-32 rounded-full bg-black/[0.08] dark:bg-white/[0.1]" />
            </div>
            <div className="flex gap-2.5">
              <div className="h-11 w-36 rounded-full bg-black/[0.08] dark:bg-white/[0.1]" />
              <div className="h-11 w-36 rounded-full bg-white dark:bg-[#1C1C1E]" />
            </div>
          </div>
        ) : (
          <div className="pt-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#8E8E93]">
                SHIFT CASH
              </span>
              <span className="px-3 py-0.5 rounded-full text-[11px] font-bold bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]">
                On Duty
              </span>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
              <p className="text-[36px] font-extrabold tracking-tight text-[#1C1C1E] dark:text-white tabular-nums">
                GH₵ {cashCollectedTotal.toFixed(2)}
              </p>
              <p className="text-[13px] font-semibold text-[#8E8E93]">
                {completedStops.length} completed · {activeStops.length} left
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/driver/stops"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-[14px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition"
              >
                <MapPin className="size-4" />
                View All Stops
              </Link>
              <Link
                href="/driver/summary"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-[14px] font-bold bg-white dark:bg-[#1C1C1E] text-[#007AFF] dark:text-[#0A84FF] shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:shadow-none hover:opacity-90 transition"
              >
                <BarChart3 className="size-4" />
                Shift Summary
              </Link>
            </div>
          </div>
        )}

        {/* Lively Animated Visuals */}
        {loading ? (
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-6 h-44 animate-pulse flex items-center gap-6">
            <div className="size-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="h-3 w-3/4 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="h-3 w-2/3 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            </div>
          </div>
        ) : (
          <DriverVisualHub
            totalStops={stops.length}
            completedStops={completedStops.length}
            bottlesDelivered={bottlesDelivered}
            emptyCollected={emptyCollectedTotal}
          />
        )}

        {/* Explore 2x2 / 4-Column Grid */}
        <section>
          <h2 className="text-[20px] font-extrabold tracking-tight text-[#1C1C1E] dark:text-white mb-3">
            Explore
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <Link
              href="/driver/stops"
              className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.01] transition flex flex-col items-start gap-2"
            >
              <MapPin className="size-6 text-[#30B0C7] dark:text-[#64D2FF]" />
              <div>
                <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                  Stops
                </p>
                <p className="text-[12px] text-[#8E8E93]">
                  {activeStops.length} pending
                </p>
              </div>
            </Link>

            <Link
              href="/driver/summary"
              className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.01] transition flex flex-col items-start gap-2"
            >
              <BarChart3 className="size-6 text-[#34C759] dark:text-[#30D158]" />
              <div>
                <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                  Summary
                </p>
                <p className="text-[12px] text-[#8E8E93]">
                  Cash &amp; bottles
                </p>
              </div>
            </Link>

            <Link
              href="/notifications"
              className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.01] transition flex flex-col items-start gap-2"
            >
              <Bell className="size-6 text-[#FF9500] dark:text-[#FF9F0A]" />
              <div>
                <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                  Alerts
                </p>
                <p className="text-[12px] text-[#8E8E93]">Route updates</p>
              </div>
            </Link>

            <Link
              href="/profile"
              className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.01] transition flex flex-col items-start gap-2"
            >
              <User className="size-6 text-[#AF52DE] dark:text-[#BF5AF2]" />
              <div>
                <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                  Profile
                </p>
                <p className="text-[12px] text-[#8E8E93]">Account &amp; theme</p>
              </div>
            </Link>
          </div>
        </section>

        {/* Next Assigned Stop Card */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[20px] font-extrabold tracking-tight text-[#1C1C1E] dark:text-white">
              Next Stop
            </h2>
            <Link
              href="/driver/stops"
              className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#007AFF] dark:text-[#0A84FF]"
            >
              See All
              <ChevronRight className="size-4" />
            </Link>
          </div>

          {loading ? (
            <div className="h-36 rounded-3xl bg-white dark:bg-[#1C1C1E] animate-pulse" />
          ) : !nextStop ? (
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-8 text-center shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
              <CheckCircle2 className="size-9 text-[#34C759] mx-auto mb-2" />
              <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                All caught up!
              </p>
              <p className="text-[13px] text-[#8E8E93] mt-0.5">
                No pending delivery stops right now.
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="size-11 rounded-full bg-[#007AFF]/12 dark:bg-[#0A84FF]/15 flex items-center justify-center shrink-0">
                    <Truck className="size-5 text-[#007AFF] dark:text-[#0A84FF]" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[16px] font-extrabold text-[#1C1C1E] dark:text-white truncate">
                        {nextStop.customerName}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          nextStop.status === "OUT_FOR_DELIVERY"
                            ? "bg-[#007AFF]/15 text-[#007AFF] dark:text-[#0A84FF]"
                            : "bg-[#FF9500]/15 text-[#C93400] dark:text-[#FF9F0A]"
                        }`}
                      >
                        {nextStop.status === "OUT_FOR_DELIVERY"
                          ? "On the Way"
                          : "Assigned"}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#8E8E93] mt-0.5 truncate">
                      {nextStop.deliveryAddress}
                      {nextStop.digitalAddress
                        ? ` · ${nextStop.digitalAddress}`
                        : ""}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-[15px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums">
                    {nextStop.bottlesDelivering} bottles
                  </p>
                  <p className="text-[12px] text-[#8E8E93]">
                    {nextStop.paymentMethod === "CASH_ON_DELIVERY"
                      ? `Collect GH₵ ${nextStop.amount.toFixed(2)}`
                      : "Paid online"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-black/[0.05] dark:border-white/[0.06]">
                {nextStop.customerPhone && (
                  <a
                    href={`tel:${nextStop.customerPhone}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-bold bg-[#34C759] text-white"
                  >
                    <Phone className="size-3.5" />
                    Call Customer
                  </a>
                )}

                {nextStop.status !== "OUT_FOR_DELIVERY" && (
                  <button
                    type="button"
                    onClick={() => handleStartDelivery(nextStop)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-bold bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white cursor-pointer"
                  >
                    <Navigation className="size-3.5 text-[#007AFF]" />
                    Start Delivery
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => openExchangeModal(nextStop)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white cursor-pointer ml-auto"
                >
                  <CheckCircle2 className="size-3.5" />
                  Complete Stop
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Complete Delivery / Bottle Exchange Modal */}
        <Modal
          isOpen={isExchangeModalOpen}
          onClose={() => setIsExchangeModalOpen(false)}
          title={
            activeStop
              ? `Complete #${activeStop.orderNumber}`
              : "Complete Delivery"
          }
        >
          {activeStop && (
            <form onSubmit={handleSubmitExchange} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                    Bottles Delivered
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={filledDelivered}
                    onChange={(e) =>
                      setFilledDelivered(parseInt(e.target.value || "0", 10))
                    }
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[15px] font-bold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                    Empties Collected
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={emptyCollected}
                    onChange={(e) =>
                      setEmptyCollected(parseInt(e.target.value || "0", 10))
                    }
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[15px] font-bold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                    Damaged Bottles
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={damagedCount}
                    onChange={(e) =>
                      setDamagedCount(parseInt(e.target.value || "0", 10))
                    }
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[15px] font-bold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                    Cash Collected (GH₵)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={cashCollected}
                    onChange={(e) =>
                      setCashCollected(parseFloat(e.target.value || "0"))
                    }
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[15px] font-bold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                  Delivery Note
                </label>
                <input
                  type="text"
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-full bg-[#34C759] text-white text-[14px] font-bold cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Confirm Delivery"}
              </button>
            </form>
          )}
        </Modal>
      </motion.div>
    </AppLayout>
  );
}
