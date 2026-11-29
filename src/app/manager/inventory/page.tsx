"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Package,
  Droplets,
  RotateCcw,
  AlertTriangle,
  Plus,
  Minus,
  X,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import ManagerPageHeader from "@/components/manager/ManagerPageHeader";

type InventoryItemType =
  | "FILLED_BOTTLES"
  | "EMPTY_BOTTLES"
  | "DAMAGED_BOTTLES"
  | "LOST_BOTTLES"
  | "DISPENSERS";

interface BottleItem {
  id?: string;
  type?: InventoryItemType;
  itemType?: InventoryItemType;
  label?: string;
  quantity?: number;
  count?: number;
  minThreshold?: number;
}

const ITEM_META: Record<
  InventoryItemType,
  { title: string; color: string; bg: string; icon: React.ComponentType<{ className?: string }> }
> = {
  FILLED_BOTTLES: {
    title: "Filled 19L Bottles",
    color: "#0A84FF",
    bg: "bg-[#0A84FF]/12 text-[#0A84FF]",
    icon: Droplets,
  },
  EMPTY_BOTTLES: {
    title: "Empty Returns",
    color: "#30B0C7",
    bg: "bg-[#30B0C7]/12 text-[#30B0C7]",
    icon: RotateCcw,
  },
  DAMAGED_BOTTLES: {
    title: "Damaged Bottles",
    color: "#FF9500",
    bg: "bg-[#FF9500]/12 text-[#FF9500]",
    icon: AlertTriangle,
  },
  LOST_BOTTLES: {
    title: "Lost Bottles",
    color: "#FF3B30",
    bg: "bg-[#FF3B30]/12 text-[#FF3B30]",
    icon: Package,
  },
  DISPENSERS: {
    title: "Dispenser Units",
    color: "#34C759",
    bg: "bg-[#34C759]/12 text-[#34C759]",
    icon: Package,
  },
};

export default function ManagerInventoryPage() {
  const [items, setItems] = useState<BottleItem[]>([]);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [adjustModal, setAdjustModal] = useState<{
    itemType: InventoryItemType;
    action: "ADD" | "DEDUCT";
  } | null>(null);
  const [quantity, setQuantity] = useState("10");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadInventory = useCallback(async () => {
    try {
      const res = await fetch("/api/inventory/bottles", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (json?.success && Array.isArray(json.data)) {
        setItems(json.data);
      }
      if (Array.isArray(json?.alerts)) {
        setAlerts(
          json.alerts.map((a: unknown) =>
            typeof a === "string" ? a : (a as { message?: string })?.message || "Low stock alert"
          )
        );
      }
    } catch {
      // keep existing
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const getQty = (type: InventoryItemType) => {
    const found = items.find((i) => (i.type || i.itemType) === type);
    return Number(found?.quantity ?? found?.count ?? 0);
  };

  const filledQty = getQty("FILLED_BOTTLES");
  const emptyQty = getQty("EMPTY_BOTTLES");
  const damagedQty = getQty("DAMAGED_BOTTLES");
  const totalBottles = Math.max(filledQty + emptyQty + damagedQty, 1);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustModal) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/inventory/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemType: adjustModal.itemType,
          action: adjustModal.action,
          quantity: Number(quantity),
          reason: reason.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.error) {
        setFeedback({ type: "err", text: json.error || "Could not adjust stock." });
      } else {
        setFeedback({ type: "ok", text: "Stock updated successfully." });
        setAdjustModal(null);
        setReason("");
        setQuantity("10");
        await loadInventory();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error updating stock." });
    } finally {
      setSubmitting(false);
    }
  };

  const displayTypes: InventoryItemType[] = [
    "FILLED_BOTTLES",
    "EMPTY_BOTTLES",
    "DAMAGED_BOTTLES",
    "LOST_BOTTLES",
  ];

  return (
    <AppLayout role="MANAGER">
      <div className="space-y-5 pb-8">
        <ManagerPageHeader
          title="Bottle Stock"
          subtitle="Live filled & empty bottle levels"
          backHref="/manager"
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

        {alerts.length > 0 && !loading && (
          <div className="rounded-3xl bg-[#FF9500]/12 px-4 py-3.5 flex items-center gap-3 text-[#FF9500]">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <p className="text-[13px] font-semibold">{alerts[0]}</p>
          </div>
        )}

        {/* Live Bottle Balance Visual */}
        {loading ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 h-[132px] animate-pulse flex flex-col justify-between">
            <div className="h-3.5 w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="h-3 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="h-3 w-56 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
          </div>
        ) : (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                Bottle Circulation
              </span>
              <span className="text-[15px] font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                {(filledQty + emptyQty + damagedQty).toLocaleString()} total
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden flex">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(filledQty / totalBottles) * 100}%` }}
                transition={{ duration: 0.6 }}
                className="h-full bg-[#0A84FF]"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(emptyQty / totalBottles) * 100}%` }}
                transition={{ duration: 0.6, delay: 0.08 }}
                className="h-full bg-[#30B0C7]"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(damagedQty / totalBottles) * 100}%` }}
                transition={{ duration: 0.6, delay: 0.16 }}
                className="h-full bg-[#FF9500]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#8E8E93]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0A84FF]" />
                {filledQty.toLocaleString()} Filled
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#30B0C7]" />
                {emptyQty.toLocaleString()} Empty
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#FF9500]" />
                {damagedQty.toLocaleString()} Damaged
              </span>
            </div>
          </div>
        )}

        {/* Stock Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-pulse">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 h-[136px] flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="flex items-center gap-1.5">
                    <div className="w-9 h-9 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="w-9 h-9 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-7 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="h-3 w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {displayTypes.map((type) => {
              const meta = ITEM_META[type];
              const Icon = meta.icon;
              const qty = getQty(type);
              return (
                <div
                  key={type}
                  className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${meta.bg}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setAdjustModal({ itemType: type, action: "DEDUCT" })}
                        className="w-9 h-9 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#1C1C1E] dark:text-white active:scale-95 transition-transform"
                        aria-label={`Deduct ${meta.title}`}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdjustModal({ itemType: type, action: "ADD" })}
                        className="w-9 h-9 rounded-full bg-[#0A84FF] flex items-center justify-center text-white active:scale-95 transition-transform"
                        aria-label={`Add ${meta.title}`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-[28px] font-bold tracking-tight text-[#1C1C1E] dark:text-white tabular-nums leading-none">
                      {qty.toLocaleString()}
                    </p>
                    <p className="text-[13px] font-medium text-[#8E8E93] mt-1.5">
                      {meta.title}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Adjust Stock Modal */}
        {adjustModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <form
              onSubmit={handleAdjust}
              className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[18px] font-bold text-[#1C1C1E] dark:text-white">
                    {adjustModal.action === "ADD" ? "Add Stock" : "Deduct Stock"}
                  </h3>
                  <p className="text-[13px] text-[#8E8E93] mt-0.5">
                    {ITEM_META[adjustModal.itemType].title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAdjustModal(null)}
                  className="w-8 h-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#8E8E93]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[12px] font-semibold text-[#8E8E93] block mb-1.5">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[15px] font-semibold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-[#8E8E93] block mb-1.5">
                    Reason (min 5 characters)
                  </label>
                  <input
                    type="text"
                    minLength={5}
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g. Morning plant refill batch"
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustModal(null)}
                  className="flex-1 h-11 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || reason.trim().length < 5}
                  className="flex-1 h-11 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Confirm"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
