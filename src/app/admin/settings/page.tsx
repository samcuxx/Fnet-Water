"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Gift, Truck, Package, Save, CheckCircle2, X } from "lucide-react";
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
      </div>
    </AppLayout>
  );
}
