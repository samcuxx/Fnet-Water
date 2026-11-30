"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Gift,
  Truck,
  Package,
  Save,
  CheckCircle2,
  X,
  AlertTriangle,
  Trash2,
  RotateCcw,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import type { SystemSettings } from "@/lib/settings-store";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [referralsPerReward, setReferralsPerReward] = useState("5");
  const [freeBottlesPerReward, setFreeBottlesPerReward] = useState("1");
  const [rewardProductLabel, setRewardProductLabel] = useState("18.9L Refill Bottle");
  const [agentCommission, setAgentCommission] = useState("5");
  const [deliveryFee, setDeliveryFee] = useState("10");
  const [freeDeliveryMin, setFreeDeliveryMin] = useState("5");
  const [lowStockThreshold, setLowStockThreshold] = useState("100");

  const [resetMode, setResetMode] = useState<"WIPE_TRANSACTIONS" | "WIPE_ALL" | null>(null);
  const [confirmPhrase, setConfirmPhrase] = useState("");
  const [clearCatalog, setClearCatalog] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (json?.success && json.settings) {
        const s: SystemSettings = json.settings;
        setSettings(s);
        setReferralsPerReward(String(s.referralsPerReward));
        setFreeBottlesPerReward(String(s.freeBottlesPerReward));
        setRewardProductLabel(s.rewardProductLabel);
        setAgentCommission(String(s.agentCommissionPerRefillGHS));
        setDeliveryFee(String(s.standardDeliveryFeeGHS));
        setFreeDeliveryMin(String(s.freeDeliveryMinBottles));
        setLowStockThreshold(String(s.lowStockAlertThreshold));
      }
    } catch {
      // keep defaults
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    if (!resetMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !resetting) {
        setResetMode(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [resetMode, resetting]);

  const openResetModal = (mode: "WIPE_TRANSACTIONS" | "WIPE_ALL") => {
    setResetMode(mode);
    setConfirmPhrase("");
    setClearCatalog(false);
    setResetError(null);
  };

  const handleSystemReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetMode) return;

    const expected =
      resetMode === "WIPE_ALL" ? "RESET SYSTEM" : "WIPE TRANSACTIONS";
    if (confirmPhrase.trim() !== expected) {
      setResetError(`Type "${expected}" exactly to confirm.`);
      return;
    }

    setResetting(true);
    setResetError(null);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/system-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: resetMode,
          confirmationPhrase: confirmPhrase.trim(),
          clearCatalog: resetMode === "WIPE_ALL" ? clearCatalog : false,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setResetError(json.message || "Could not reset system data.");
        return;
      }

      setResetMode(null);
      setConfirmPhrase("");
      setFeedback({
        type: "ok",
        text:
          json.message ||
          "System data cleared successfully.",
      });
    } catch {
      setResetError("Network error while resetting system data.");
    } finally {
      setResetting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referralsPerReward: Number(referralsPerReward),
          freeBottlesPerReward: Number(freeBottlesPerReward),
          rewardProductLabel,
          agentCommissionPerRefillGHS: Number(agentCommission),
          standardDeliveryFeeGHS: Number(deliveryFee),
          freeDeliveryMinBottles: Number(freeDeliveryMin),
          lowStockAlertThreshold: Number(lowStockThreshold),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", text: json.message || "Could not save rules." });
      } else {
        setSettings(json.settings);
        setFeedback({ type: "ok", text: "System rules & rewards saved." });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error saving rules." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="Rules & Rewards"
          subtitle="Configure referral rewards, commissions & thresholds"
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
            <span className="flex items-center gap-2">
              {feedback.type === "ok" && <CheckCircle2 className="w-4 h-4" />}
              {feedback.text}
            </span>
            <button onClick={() => setFeedback(null)} className="p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-3 w-40 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-4 w-64 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            </div>
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-4">
              <div className="h-4 w-44 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="h-3 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="h-11 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-4">
              <div className="h-4 w-40 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="h-3 w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="h-11 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <div className="h-3 w-36 rounded-full bg-white dark:bg-[#1C1C1E]" />
              <div className="h-11 w-32 rounded-full bg-white dark:bg-[#1C1C1E]" />
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            {/* Live Reward Rule Preview */}
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0A84FF]/12 text-[#0A84FF] flex items-center justify-center shrink-0">
                <Gift className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                  Active Referral Reward Rule
                </p>
                <p className="text-[16px] font-bold text-[#1C1C1E] dark:text-white mt-0.5">
                  Every {referralsPerReward || 5} qualified referrals ={" "}
                  {freeBottlesPerReward || 1} free {rewardProductLabel || "product"}
                </p>
              </div>
            </div>

            {/* Referral & Commission Rules */}
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#0A84FF]">
                <Gift className="w-4 h-4" />
                <h3 className="text-[14px] font-bold uppercase tracking-[0.05em]">
                  Referral &amp; Agent Rewards
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1.5 px-1">
                    Referrals Required for Free Reward
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    required
                    value={referralsPerReward}
                    onChange={(e) => setReferralsPerReward(e.target.value)}
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1.5 px-1">
                    Free Bottles / Units Awarded
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    required
                    value={freeBottlesPerReward}
                    onChange={(e) => setFreeBottlesPerReward(e.target.value)}
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1.5 px-1">
                    Reward Product Name
                  </label>
                  <input
                    type="text"
                    required
                    value={rewardProductLabel}
                    onChange={(e) => setRewardProductLabel(e.target.value)}
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1.5 px-1">
                    Agent Commission per Refill (GHS)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    required
                    value={agentCommission}
                    onChange={(e) => setAgentCommission(e.target.value)}
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Delivery & Inventory Rules */}
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#34C759]">
                <Truck className="w-4 h-4" />
                <h3 className="text-[14px] font-bold uppercase tracking-[0.05em]">
                  Delivery &amp; Stock Rules
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1.5 px-1">
                    Standard Delivery Fee (GHS)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    required
                    value={deliveryFee}
                    onChange={(e) => setDeliveryFee(e.target.value)}
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1.5 px-1">
                    Free Delivery Min Bottles
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    required
                    value={freeDeliveryMin}
                    onChange={(e) => setFreeDeliveryMin(e.target.value)}
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1.5 px-1 flex items-center gap-1">
                    <Package className="w-3.5 h-3.5" />
                    Low Stock Alert Level
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    required
                    value={lowStockThreshold}
                    onChange={(e) => setLowStockThreshold(e.target.value)}
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[12px] text-[#8E8E93]">
                {settings?.updatedAt
                  ? `Last updated ${new Date(settings.updatedAt).toLocaleString()}`
                  : ""}
              </span>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 h-11 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold active:scale-[0.99] transition disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save Rules"}
              </button>
            </div>
          </form>
        )}

        {/* Production Data & System Reset */}
        {!loading && (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-5 border border-[#FF3B30]/20">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[#FF3B30]">
                  <AlertTriangle className="w-4 h-4" />
                  <h3 className="text-[14px] font-bold uppercase tracking-[0.05em]">
                    Production Data &amp; System Reset
                  </h3>
                </div>
                <p className="text-[13px] text-[#8E8E93]">
                  Clear test orders and transactions, or wipe everything to launch
                  cleanly with only your System Admin account.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Option 1: Clear Transactions */}
              <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-4 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                    Clear All Transactions &amp; Orders
                  </p>
                  <p className="text-[12.5px] leading-relaxed text-[#8E8E93]">
                    Deletes all orders, deliveries, payments, bottle exchanges,
                    notifications, and logs. Keeps all users, products, and rules.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openResetModal("WIPE_TRANSACTIONS")}
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full bg-[#FF9500]/15 text-[#FF9500] text-[13px] font-bold hover:bg-[#FF9500]/25 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Clear Transactions
                </button>
              </div>

              {/* Option 2: Full System Wipe */}
              <div className="rounded-2xl bg-[#FF3B30]/8 dark:bg-[#FF3B30]/12 p-4 flex flex-col justify-between gap-4 border border-[#FF3B30]/20">
                <div className="space-y-1.5">
                  <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                    Wipe All Data (Fresh Production Start)
                  </p>
                  <p className="text-[12.5px] leading-relaxed text-[#8E8E93]">
                    Deletes all transactions, orders, customers, dispensers,
                    bottle stock, and every user except your own System Admin
                    account so you can create your own users from scratch.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openResetModal("WIPE_ALL")}
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full bg-[#FF3B30] text-white text-[13px] font-bold hover:opacity-90 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Wipe All System Data
                </button>
              </div>
            </div>
          </div>
        )}

        {/* System Reset Confirmation Modal */}
        {resetMode && (
          <div
            onClick={() => !resetting && setResetMode(null)}
            className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-3 sm:p-4"
          >
            <form
              onSubmit={handleSystemReset}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 text-[#FF3B30]">
                  <div className="w-10 h-10 rounded-2xl bg-[#FF3B30]/12 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-[17px] font-bold text-[#1C1C1E] dark:text-white">
                      {resetMode === "WIPE_ALL"
                        ? "Wipe All System Data?"
                        : "Clear All Transactions?"}
                    </h3>
                    <p className="text-[12px] text-[#8E8E93]">
                      This action cannot be undone.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={resetting}
                  onClick={() => setResetMode(null)}
                  className="w-8 h-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#8E8E93] shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3.5 text-[12.5px] space-y-1.5 text-[#1C1C1E] dark:text-white">
                {resetMode === "WIPE_ALL" ? (
                  <>
                    <p className="font-semibold">This will permanently remove:</p>
                    <p className="text-[#8E8E93]">
                      • All orders, deliveries, payments, installments &amp; logs
                    </p>
                    <p className="text-[#8E8E93]">
                      • All customers, drivers, agents, managers &amp; other admins
                    </p>
                    <p className="text-[#8E8E93]">
                      • All dispenser units, addresses &amp; bottle stock counts
                    </p>
                    <p className="text-[#34C759] font-semibold pt-1">
                      ✓ Kept: Only your currently signed-in System Admin account
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-semibold">This will permanently remove:</p>
                    <p className="text-[#8E8E93]">
                      • All orders, deliveries, bottle exchanges &amp; referrals
                    </p>
                    <p className="text-[#8E8E93]">
                      • All payment transactions, installments &amp; notifications
                    </p>
                    <p className="text-[#34C759] font-semibold pt-1">
                      ✓ Kept: All users, products, dispensers &amp; system rules
                    </p>
                  </>
                )}
              </div>

              {resetMode === "WIPE_ALL" && (
                <label className="flex items-center gap-2.5 text-[13px] font-medium text-[#1C1C1E] dark:text-white cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={clearCatalog}
                    onChange={(e) => setClearCatalog(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#FF3B30]"
                  />
                  Also clear Products &amp; Dispenser Models catalog
                </label>
              )}

              <div>
                <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1.5">
                  Type{" "}
                  <span className="font-bold text-[#1C1C1E] dark:text-white">
                    {resetMode === "WIPE_ALL"
                      ? "RESET SYSTEM"
                      : "WIPE TRANSACTIONS"}
                  </span>{" "}
                  to confirm
                </label>
                <input
                  type="text"
                  autoFocus
                  value={confirmPhrase}
                  onChange={(e) => setConfirmPhrase(e.target.value)}
                  placeholder={
                    resetMode === "WIPE_ALL"
                      ? "RESET SYSTEM"
                      : "WIPE TRANSACTIONS"
                  }
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white focus:outline-none"
                />
              </div>

              {resetError && (
                <p className="text-[12.5px] font-semibold text-[#FF3B30]">
                  {resetError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={resetting}
                  onClick={() => setResetMode(null)}
                  className="px-5 h-10 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[13.5px] font-semibold text-[#1C1C1E] dark:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    resetting ||
                    confirmPhrase.trim() !==
                      (resetMode === "WIPE_ALL"
                        ? "RESET SYSTEM"
                        : "WIPE TRANSACTIONS")
                  }
                  className="px-5 h-10 rounded-full bg-[#FF3B30] text-white text-[13.5px] font-bold disabled:opacity-40 cursor-pointer"
                >
                  {resetting ? "Wiping..." : "Confirm Wipe"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
