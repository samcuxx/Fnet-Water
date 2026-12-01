"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Gift, Copy, Check, Share2, Users, Droplets } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import CustomerPageHeader from "@/components/customer/CustomerPageHeader";
import type { CustomerReferralStats } from "@/lib/referral-store";

export default function CustomerReferralsPage() {
  const [stats, setStats] = useState<CustomerReferralStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [redeemFeedback, setRedeemFeedback] = useState<string | null>(null);
  const [isRedeeming, setIsRedeeming] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const res = await fetch("/api/customer/referrals");
      const data = await res.json();
      if (data.success && data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to load referral stats:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const s = stats || {
    referralCode: "FNW-AMA01",
    referralLink: "",
    totalInvited: 0,
    qualifiedCount: 0,
    pendingCount: 0,
    freeBottlesEarned: 0,
    freeBottleBalance: 0,
    progressTowardsNext: 0,
    progressPercent: 0,
    referralsPerReward: 5,
    freeBottlesPerReward: 1,
    rewardProductLabel: "18.9L Refill Bottle",
    referees: [],
  };
  const targetReferrals = s.referralsPerReward || 5;

  const handleCopy = () => {
    navigator.clipboard.writeText(s.referralLink || s.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `Order clean 18.9L water delivered to your door with F-Net Water Hub! Use my code ${s.referralCode}: ${s.referralLink}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const handleRedeem = async () => {
    setIsRedeeming(true);
    setRedeemFeedback(null);
    try {
      const res = await fetch("/api/customer/referrals/redeem", {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        setRedeemFeedback("1 Free Refill Credit added! You can use it on your next order.");
        await loadStats();
      } else {
        setRedeemFeedback(data.error || "Cannot redeem credit right now.");
      }
    } catch {
      setRedeemFeedback("Network error redeeming credit.");
    } finally {
      setIsRedeeming(false);
    }
  };

  const refereePagination = usePagination(stats?.referees ?? [], 20);

  return (
    <AppLayout role="CUSTOMER">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <CustomerPageHeader
          title="Refer & Earn"
          subtitle="Invite 5 friends, get 1 free 19L water refill"
          backHref="/customer"
          rightElement={
            <Link
              href="/customer/order?type=refill"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-bold bg-[#AF52DE] dark:bg-[#BF5AF2] text-white hover:opacity-90 transition"
            >
              Order Refill
            </Link>
          }
        />

        {redeemFeedback && (
          <div className="bg-[#34C759]/12 text-[#248A3D] dark:text-[#30D158] px-4 py-3 rounded-2xl text-[13.5px] font-semibold flex items-center justify-between">
            <span>{redeemFeedback}</span>
            <button
              type="button"
              onClick={() => setRedeemFeedback(null)}
              className="font-bold ml-3 cursor-pointer"
            >
              Close
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            <div className="h-44 rounded-3xl bg-white dark:bg-[#1C1C1E] animate-pulse" />
            <div className="h-32 rounded-3xl bg-white dark:bg-[#1C1C1E] animate-pulse" />
          </div>
        ) : (
          <>
            {/* Editorial Invite Code Hero */}
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div>
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#AF52DE] dark:text-[#BF5AF2]">
                  Your Invite Code
                </p>
                <p className="text-[30px] font-extrabold tracking-wide text-[#1C1C1E] dark:text-white mt-1 font-mono">
                  {s.referralCode}
                </p>
                <p className="text-[13px] text-[#8E8E93] mt-1">
                  Share this code with friends and family
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13.5px] font-bold bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white cursor-pointer hover:opacity-85 transition"
                >
                  {copied ? (
                    <Check className="size-4 text-[#34C759]" />
                  ) : (
                    <Copy className="size-4 text-[#007AFF]" />
                  )}
                  {copied ? "Copied" : "Copy Link"}
                </button>
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13.5px] font-bold bg-[#34C759] text-white cursor-pointer hover:opacity-90 transition"
                >
                  <Share2 className="size-4" />
                  WhatsApp
                </button>
              </div>
            </div>

            {/* Progress & Free Credits */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
                <Users className="size-6 text-[#007AFF] dark:text-[#0A84FF] mb-3" />
                <p className="text-[26px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums">
                  {s.totalInvited}
                </p>
                <p className="text-[12.5px] font-semibold text-[#8E8E93]">
                  Friends Invited
                </p>
              </div>

              <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
                <Droplets className="size-6 text-[#34C759] dark:text-[#30D158] mb-3" />
                <p className="text-[26px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums">
                  {s.freeBottleBalance}
                </p>
                <p className="text-[12.5px] font-semibold text-[#8E8E93]">
                  Free Refills Ready
                </p>
              </div>

              <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[13px] font-bold text-[#1C1C1E] dark:text-white">
                      Next Free Refill
                    </span>
                    <span className="text-[13px] font-bold text-[#AF52DE] dark:text-[#BF5AF2]">
                      {s.progressTowardsNext} / {targetReferrals}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${s.progressPercent}%` }}
                      transition={{ duration: 0.7 }}
                      className="h-full rounded-full bg-[#AF52DE] dark:bg-[#BF5AF2]"
                    />
                  </div>
                </div>

                {s.progressTowardsNext >= targetReferrals && (
                  <button
                    type="button"
                    disabled={isRedeeming}
                    onClick={handleRedeem}
                    className="mt-3 w-full py-2 rounded-full bg-[#AF52DE] text-white text-[13px] font-bold cursor-pointer"
                  >
                    {isRedeeming ? "Claiming..." : "Claim Free Refill"}
                  </button>
                )}
              </div>
            </div>

            {/* Invited Friends List */}
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
              <h3 className="text-[17px] font-extrabold text-[#1C1C1E] dark:text-white mb-4">
                Invited Friends
              </h3>
              {s.referees.length === 0 ? (
                <div className="py-8 text-center">
                  <Gift className="size-8 text-[#AF52DE] dark:text-[#BF5AF2] mx-auto mb-2" />
                  <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white">
                    No friends joined yet
                  </p>
                  <p className="text-[12.5px] text-[#8E8E93] mt-0.5">
                    Share your code above to start earning free water refills.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                  {refereePagination.paginatedItems.map((r, idx) => (
                    <div
                      key={idx}
                      className="py-3 flex items-center justify-between first:pt-0 last:pb-0"
                    >
                      <div>
                        <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white">
                          {r.name}
                        </p>
                        <p className="text-[12px] text-[#8E8E93]">
                          Joined {new Date(r.joinedDate).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-[11.5px] font-bold ${
                          r.isQualified
                            ? "bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]"
                            : "bg-[#FF9500]/15 text-[#C93400] dark:text-[#FF9F0A]"
                        }`}
                      >
                        {r.isQualified ? "Completed" : "Pending"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {s.referees.length > 0 && (
              <DataPagination
                page={refereePagination.page}
                totalPages={refereePagination.totalPages}
                totalItems={refereePagination.totalItems}
                startItem={refereePagination.startItem}
                endItem={refereePagination.endItem}
                pageSize={refereePagination.pageSize}
                onPageChange={refereePagination.setPage}
                onPageSizeChange={refereePagination.setPageSize}
                itemLabel="referrals"
              />
            )}
          </>
        )}
      </motion.div>
    </AppLayout>
  );
}
