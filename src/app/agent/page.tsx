"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import {
  UserPlus,
  QrCode,
  Users,
  Package,
  ChevronRight,
  Droplets,
  Wallet,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AgentPageHeader from "@/components/agent/AgentPageHeader";
import AgentVisualHub from "@/components/agent/AgentVisualHub";
import {
  AddCustomerModal,
  SendRefillModal,
  ShareCodeModal,
  AgentWithdrawModal,
  type AgentCustomerItem,
} from "@/components/agent/AgentModals";
import type { AgentStats } from "@/lib/referral-store";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function AgentDashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<AgentStats | null>(null);
  const [customers, setCustomers] = useState<AgentCustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [pendingWithdrawals, setPendingWithdrawals] = useState(0);
  const [orderCustomer, setOrderCustomer] = useState<AgentCustomerItem | null>(
    null
  );

  const loadAgentData = useCallback(async () => {
    try {
      const [res, walletRes] = await Promise.all([
        fetch("/api/agent/stats"),
        fetch("/api/agent/wallet", { cache: "no-store" }),
      ]);
      const data = await res.json();
      const walletData = await walletRes.json().catch(() => null);
      if (walletData?.success && walletData.wallet) {
        setWalletBalance(Number(walletData.wallet.withdrawableBalanceGHS ?? 0));
        setPendingWithdrawals(Number(walletData.wallet.pendingWithdrawalsGHS ?? 0));
      }
      if (data.success && data.stats) {
        setStats(data.stats);
        const mapped: AgentCustomerItem[] = (
          data.stats.referees || []
        ).map((c: any, idx: number) => ({
          id: c.id || `c_${idx}`,
          customerName: c.customerName || "Customer",
          customerCode: `CUST-${1000 + idx}`,
          phone: c.phone || "",
          deliveryArea: c.deliveryArea || "Customer Address",
          bottlesHeld: 2,
          dispenserStatus: "Refill Only",
          status: idx % 3 === 1 ? "NEEDS_REFILL" : "ACTIVE",
          refillsCount: c.refillsCount ?? 0,
          lastOrderDate: c.onboardedDate
            ? new Date(c.onboardedDate).toLocaleDateString()
            : "Active",
        }));
        setCustomers(mapped);
      }
    } catch (err) {
      console.error("Failed to load agent stats:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAgentData();
    const timer = setInterval(loadAgentData, 6000);
    const onFocus = () => loadAgentData();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadAgentData]);

  const agentName = session?.user?.name || "Agent";
  const firstName = agentName.split(" ")[0];
  const agentCode = stats?.agentCode || "AGT-001";
  const earningsGHS = stats?.totalCommissionGHS ?? 0;
  const availableWalletGHS = walletBalance ?? earningsGHS;
  const totalCustomers = stats?.totalOnboarded ?? customers.length;
  const totalRefills = stats?.totalRefillsOrdered ?? 0;
  const needsRefillCount = customers.filter(
    (c) => c.status === "NEEDS_REFILL"
  ).length;

  return (
    <AppLayout role="AGENT">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <AgentPageHeader
          showBrand
          title={`${getGreeting()}, ${firstName}`}
          subtitle="Manage your customers & refill orders"
        />

        {feedback && (
          <div className="bg-[#34C759]/12 text-[#248A3D] dark:text-[#30D158] px-4 py-3 rounded-2xl text-[13.5px] font-semibold flex items-center justify-between">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="font-bold ml-3 cursor-pointer"
            >
              Close
            </button>
          </div>
        )}

        {/* Editorial Earnings Strip directly on canvas */}
        {loading ? (
          <div className="pt-1 space-y-4 animate-pulse">
            <div className="flex justify-between">
              <div className="h-3 w-24 rounded-full bg-black/[0.08] dark:bg-white/[0.1]" />
              <div className="h-5 w-20 rounded-full bg-black/[0.08] dark:bg-white/[0.1]" />
            </div>
            <div className="h-9 w-44 rounded-2xl bg-black/[0.08] dark:bg-white/[0.1]" />
            <div className="flex gap-2.5">
              <div className="h-11 w-36 rounded-full bg-black/[0.08] dark:bg-white/[0.1]" />
              <div className="h-11 w-36 rounded-full bg-white dark:bg-[#1C1C1E]" />
            </div>
          </div>
        ) : (
          <div className="pt-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#8E8E93]">
                YOUR EARNINGS
              </span>
              <span className="px-3 py-0.5 rounded-full text-[11px] font-bold bg-[#007AFF]/12 text-[#007AFF] dark:text-[#0A84FF]">
                {agentCode}
              </span>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
              <div>
                <p className="text-[36px] font-extrabold tracking-tight text-[#1C1C1E] dark:text-white tabular-nums">
                  GH₵ {availableWalletGHS.toFixed(2)}
                </p>
                <p className="text-[12px] text-[#8E8E93]">
                  Total Earned: GH₵ {earningsGHS.toFixed(2)}
                  {pendingWithdrawals > 0 ? ` · Pending Withdrawal: GH₵ ${pendingWithdrawals.toFixed(2)}` : ""}
                </p>
              </div>
              <p className="text-[13px] font-semibold text-[#8E8E93]">
                GH₵ 5.00 / refill
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-[14px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition cursor-pointer"
              >
                <UserPlus className="size-4" />
                Add Customer
              </button>
              <button
                type="button"
                onClick={() => setWithdrawOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-[14px] font-bold bg-[#34C759] text-white hover:opacity-90 transition cursor-pointer"
              >
                <Wallet className="size-4" />
                Withdraw
              </button>
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-[14px] font-bold bg-white dark:bg-[#1C1C1E] text-[#007AFF] dark:text-[#0A84FF] shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:shadow-none hover:opacity-90 transition cursor-pointer"
              >
                <QrCode className="size-4" />
                Share Code
              </button>
            </div>
          </div>
        )}

        {/* Animated Visual Hub */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 bg-white dark:bg-[#1C1C1E] rounded-3xl p-6 h-44 animate-pulse flex items-center gap-5">
              <div className="size-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="h-3 w-3/4 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-2 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-3 w-2/3 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-2 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            </div>
            <div className="lg:col-span-7 bg-white dark:bg-[#1C1C1E] rounded-3xl p-6 h-44 animate-pulse flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <div className="h-4 w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-7 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
              <div className="flex items-end justify-between gap-3 h-24 pt-2">
                {[50, 75, 40, 65, 90].map((h, idx) => (
                  <div
                    key={idx}
                    style={{ height: `${h}%` }}
                    className="flex-1 max-w-[28px] mx-auto rounded-xl bg-[#F2F2F7] dark:bg-[#2C2C2E]"
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <AgentVisualHub
            customerCount={totalCustomers}
            refillsCount={totalRefills}
            dispensersCount={Math.max(0, Math.floor(totalCustomers / 2))}
            needsRefillCount={needsRefillCount}
            commissionGHS={earningsGHS}
          />
        )}

        {/* Explore 2x2 / 4-Column Grid */}
        <section>
          <h2 className="text-[20px] font-extrabold tracking-tight text-[#1C1C1E] dark:text-white mb-3">
            Explore
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <Link
              href="/agent/customers"
              className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.01] transition flex flex-col items-start gap-2"
            >
              <Users className="size-6 text-[#007AFF] dark:text-[#0A84FF]" />
              <div>
                <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                  Customers
                </p>
                <p className="text-[12px] text-[#8E8E93]">
                  {totalCustomers} total
                </p>
              </div>
            </Link>

            <Link
              href="/agent/orders"
              className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.01] transition flex flex-col items-start gap-2"
            >
              <Package className="size-6 text-[#30B0C7] dark:text-[#64D2FF]" />
              <div>
                <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                  Orders
                </p>
                <p className="text-[12px] text-[#8E8E93]">
                  {needsRefillCount > 0
                    ? `${needsRefillCount} need refill`
                    : "Send refills"}
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.01] transition flex flex-col items-start gap-2 text-left cursor-pointer"
            >
              <UserPlus className="size-6 text-[#34C759] dark:text-[#30D158]" />
              <div>
                <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                  New Sign-up
                </p>
                <p className="text-[12px] text-[#8E8E93]">Add a customer</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.01] transition flex flex-col items-start gap-2 text-left cursor-pointer"
            >
              <QrCode className="size-6 text-[#AF52DE] dark:text-[#BF5AF2]" />
              <div>
                <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                  Invite Code
                </p>
                <p className="text-[12px] text-[#8E8E93]">{agentCode}</p>
              </div>
            </button>
          </div>
        </section>

        {/* Recent Customers */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[20px] font-extrabold tracking-tight text-[#1C1C1E] dark:text-white">
              Customers ({customers.length})
            </h2>
            <Link
              href="/agent/customers"
              className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#007AFF] dark:text-[#0A84FF]"
            >
              See All
              <ChevronRight className="size-4" />
            </Link>
          </div>

          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-2 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none divide-y divide-black/[0.05] dark:divide-white/[0.06]">
            {loading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-12 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] animate-pulse"
                  />
                ))}
              </div>
            ) : customers.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                  No customers yet
                </p>
                <p className="text-[13px] text-[#8E8E93] mt-1 mb-4">
                  Add your first customer to start sending refills.
                </p>
                <button
                  type="button"
                  onClick={() => setAddOpen(true)}
                  className="px-5 py-2.5 rounded-full text-[13px] font-bold bg-[#007AFF] text-white cursor-pointer"
                >
                  Add Customer
                </button>
              </div>
            ) : (
              customers.slice(0, 4).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-10 rounded-full bg-[#007AFF]/12 text-[#007AFF] dark:text-[#0A84FF] font-extrabold flex items-center justify-center shrink-0">
                      {c.customerName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[14.5px] font-bold text-[#1C1C1E] dark:text-white truncate">
                        {c.customerName}
                      </p>
                      <p className="text-[12px] text-[#8E8E93] truncate">
                        {c.deliveryArea} · {c.refillsCount} refills
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOrderCustomer(c)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[12.5px] font-bold bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#007AFF] dark:text-[#0A84FF] cursor-pointer shrink-0"
                  >
                    <Droplets className="size-3.5" />
                    Refill
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        <AddCustomerModal
          isOpen={addOpen}
          onClose={() => setAddOpen(false)}
          onSuccess={(created, msg) => {
            setCustomers((prev) => [created, ...prev]);
            setFeedback(msg);
          }}
        />

        <SendRefillModal
          customer={orderCustomer}
          onClose={() => setOrderCustomer(null)}
          onSent={(c, qty) => {
            setFeedback(`Sent ${qty} refill bottles for ${c.customerName}.`);
            loadAgentData();
          }}
        />

        <ShareCodeModal
          isOpen={shareOpen}
          onClose={() => setShareOpen(false)}
          agentCode={agentCode}
          referralLink={stats?.referralLink || ""}
        />

        <AgentWithdrawModal
          isOpen={withdrawOpen}
          onClose={() => setWithdrawOpen(false)}
          availableBalance={availableWalletGHS}
          onSuccess={(msg) => {
            setFeedback(msg);
            loadAgentData();
          }}
        />
      </motion.div>
    </AppLayout>
  );
}
