"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import type { ApexOptions } from "apexcharts";
import AppLayout from "@/components/layout/AppLayout";
import StatCard from "@/components/common/StatCard";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import { staggerContainer, fadeInUp, cardHoverMotion } from "@/lib/animations";
import type { StoredAddress, StoredCustomerProfile } from "@/lib/customer-store";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface RecentOrder {
  id: string;
  title: string;
  date: string;
  amount: string;
  status: "Delivered" | "Assigned" | "Pending";
}

const RECENT_ORDERS: RecentOrder[] = [
  {
    id: "FNW-8821",
    title: "19L Refill (4 Bottles)",
    date: "Today, 10:45 AM",
    amount: "GH₵ 120.00",
    status: "Delivered",
  },
  {
    id: "FNW-8823",
    title: "19L Refill (2 Bottles)",
    date: "Yesterday",
    amount: "GH₵ 60.00",
    status: "Delivered",
  },
  {
    id: "FNW-8825",
    title: "19L Refill (1 Bottle)",
    date: "Nov 3, 2026",
    amount: "GH₵ 30.00",
    status: "Delivered",
  },
];

export default function CustomerDashboardPage() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [profile, setProfile] = useState<StoredCustomerProfile | null>(null);
  const [userName, setUserName] = useState<string>("Ama Osei");
  const [addresses, setAddresses] = useState<StoredAddress[]>([]);
  const [chartTab, setChartTab] = useState<"consumption" | "dispenser">("consumption");
  const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  // Load customer profile and addresses
  const loadCustomerData = useCallback(async () => {
    try {
      const [profRes, addrRes] = await Promise.all([
        fetch("/api/customer/profile"),
        fetch("/api/customer/addresses"),
      ]);

      const profData = await profRes.json();
      if (profData.success) {
        if (profData.customer) setProfile(profData.customer);
        if (profData.user?.name) setUserName(profData.user.name);
      }

      const addrData = await addrRes.json();
      if (addrData.success && addrData.addresses) {
        setAddresses(addrData.addresses);
      }
    } catch (err) {
      console.error("Failed to fetch customer dashboard data:", err);
    }
  }, []);

  useEffect(() => {
    loadCustomerData();
  }, [loadCustomerData]);

  // Default address
  const defaultAddress =
    addresses.find((a) => a.isDefault) || addresses[0] || null;

  // Monthly Consumption ApexChart
  const barOptions: ApexOptions = {
    colors: ["#0057B8"],
    chart: {
      fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
      type: "bar",
      height: 200,
      toolbar: { show: false },
    },
    plotOptions: {
      bar: {
        columnWidth: "45%",
        borderRadius: 4,
        borderRadiusApplication: "end",
      },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"],
      labels: { style: { colors: isDark ? "#9CA3AF" : "#667085", fontSize: "11px" } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        style: { colors: isDark ? "#9CA3AF" : "#667085", fontSize: "11px" },
        formatter: (val) => `${val}`,
      },
    },
    grid: {
      borderColor: isDark ? "#1F2937" : "#F2F4F7",
      strokeDashArray: 3,
    },
    tooltip: {
      y: { formatter: (val) => `${val} Refill Bottles` },
    },
  };

  const barSeries = [
    {
      name: "19L Refills",
      data: [6, 8, 7, 10, 9, 12],
    },
  ];

  // Dispenser Rent-to-Own Radial Gauge calculation
  const paidMonths = profile?.dispenserPaidMonths ?? 8;
  const totalMonths = profile?.dispenserTotalMonths ?? 12;
  const gaugePercent = Math.round((paidMonths / totalMonths) * 100);

  const radialOptions: ApexOptions = {
    colors: ["#0057B8"],
    chart: {
      fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
      type: "radialBar",
      height: 240,
      sparkline: { enabled: true },
    },
    plotOptions: {
      radialBar: {
        startAngle: -85,
        endAngle: 85,
        hollow: { size: "72%" },
        track: {
          background: isDark ? "#1F2937" : "#E4E7EC",
          strokeWidth: "100%",
          margin: 5,
        },
        dataLabels: {
          name: { show: false },
          value: {
            fontSize: "26px",
            fontWeight: "700",
            offsetY: -25,
            color: isDark ? "#F9FAFB" : "#1D2939",
            formatter: (val) => `${val}%`,
          },
        },
      },
    },
    fill: { type: "solid", colors: ["#0057B8"] },
    stroke: { lineCap: "round" },
    labels: ["Installment Progress"],
  };

  const radialSeries = [gaugePercent];

  // Copy referral code to clipboard
  const handleCopyCode = () => {
    const code = profile?.referralCode || "FNW-AMA01";
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const referralsTowardsNext = (profile?.totalReferrals ?? 5) % 5;

  const getStatusBadge = (status: RecentOrder["status"]) => {
    switch (status) {
      case "Delivered":
        return <Badge color="success" size="sm">Delivered</Badge>;
      case "Assigned":
        return <Badge color="info" size="sm">Assigned</Badge>;
      case "Pending":
        return <Badge color="warning" size="sm">Pending</Badge>;
    }
  };

  return (
    <AppLayout role="CUSTOMER">
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-6 max-w-5xl mx-auto"
      >
        {/* Header: Greeting & Primary Order Action */}
        <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-gray-900/70 p-5 sm:p-6 rounded-xl border border-gray-100 dark:border-gray-800/80 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                Hello, {userName}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-blue-50 dark:bg-blue-950/60 text-[#0055a4] dark:text-sky-400 border border-blue-200 dark:border-blue-800/80">
                {profile?.customerCode || "CUST-8802"}
              </span>
            </div>

            {defaultAddress && (
              <Link
                href="/customer/addresses"
                className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-[#0055a4] dark:text-gray-400 dark:hover:text-sky-400 transition"
              >
                <svg className="size-3.5 text-[#0055a4] shrink-0 fill-current" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                <span className="truncate max-w-[200px] sm:max-w-xs">{defaultAddress.areaName}</span>
                <span className="font-mono text-[11px] text-gray-400">({defaultAddress.digitalAddress})</span>
              </Link>
            )}
          </div>

          {/* Dual Order Actions: Refill & Non-Refill */}
          <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
            <Link
              href="/customer/order?type=refill"
              className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#0055a4] hover:bg-[#003d7a] active:bg-[#003d7a] transition shadow-sm cursor-pointer"
            >
              Order Refill
            </Link>
            <Link
              href="/customer/order?type=non-refill"
              className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-[#0055a4] dark:text-sky-400 bg-white dark:bg-gray-900 border border-[#0055a4]/80 dark:border-sky-400/80 hover:bg-blue-50/60 dark:hover:bg-blue-950/40 active:bg-blue-100 transition shadow-sm cursor-pointer"
            >
              Order Non-Refill
            </Link>
          </div>
        </motion.div>

        {/* 3-Card Summary Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Bottles Held"
            value={profile?.bottlesHeld ?? 4}
            subtitle="Empty bottles ready"
            c1="#4299e1"
            c2="#2b6cb0"
            icon={
              <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
              </svg>
            }
          />
          <StatCard
            title="Free Credits"
            value={profile?.freeBottleBalance ?? 1}
            subtitle="Referral reward"
            c1="#48bb78"
            c2="#2f855a"
            valueClassName="text-emerald-600 dark:text-emerald-400"
            href="/customer/referrals"
            icon={
              <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 6h-2.18c.11-.31.18-.65.18-1a2.5 2.5 0 0 0-5 0c0 .35.07.69.18 1H11a2.5 2.5 0 0 0-5 0c0 .35.07.69.18 1H4a2 2 0 0 0-2 2v3a1 1 0 0 0 1 1h1v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7h1a1 1 0 0 0 1-1V8a2 2 0 0 0-2-2z" />
              </svg>
            }
          />
          <StatCard
            title="Dispenser Plan"
            value={`${paidMonths}/${totalMonths}m`}
            subtitle="Rent-to-own"
            c1="#ed8936"
            c2="#c05621"
            href="/customer/dispenser"
            icon={
              <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.993.883L4 8v8a2 2 0 001.85 1.995L6 18h8a2 2 0 001.995-1.85L16 16V8a1 1 0 00-.883-.993L15 7h-1V6a4 4 0 00-4-4zm0 2a2 2 0 012 2v1H8V6a2 2 0 012-2z" />
              </svg>
            }
          />
        </div>

        {/* Clean Visual Hub with Tab Switcher */}
        <div className="rounded-xl border border-gray-100 dark:border-gray-800/80 bg-white dark:bg-gray-900/70 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
            {/* Pill Tab Switcher */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-gray-100 dark:bg-gray-800 text-xs">
              <button
                type="button"
                onClick={() => setChartTab("consumption")}
                className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                  chartTab === "consumption"
                    ? "bg-white dark:bg-gray-900 text-[#0055a4] dark:text-sky-400 shadow-sm"
                    : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                Refill Usage
              </button>
              <button
                type="button"
                onClick={() => setChartTab("dispenser")}
                className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                  chartTab === "dispenser"
                    ? "bg-white dark:bg-gray-900 text-[#0055a4] dark:text-sky-400 shadow-sm"
                    : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                Dispenser Plan
              </button>
            </div>

            <span className="text-xs text-gray-500 dark:text-gray-400">
              {chartTab === "consumption" ? "Avg 8.6 btls/mo" : `${gaugePercent}% paid`}
            </span>
          </div>

          <div className="pt-3">
            {chartTab === "consumption" ? (
              <Chart options={barOptions} series={barSeries} type="bar" height={200} />
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                <div className="relative size-32 rounded-xl overflow-hidden bg-sky-50 dark:bg-gray-800/60 p-2 shrink-0 border border-gray-100 dark:border-gray-800">
                  <Image
                    src="/images/product/fnet-smart-dispenser.jpg"
                    alt="Smart Digital Dispenser"
                    fill
                    sizes="128px"
                    className="object-contain p-1"
                  />
                </div>
                <div className="flex flex-col items-center flex-1 w-full max-w-sm">
                  <Chart options={radialOptions} series={radialSeries} type="radialBar" height={220} />
                  <div className="w-full pt-2 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800">
                    <span>Paid: GH₵ {(paidMonths * 200).toFixed(2)}</span>
                    <span>Remaining: GH₵ {((totalMonths - paidMonths) * 200).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity List (Mobile Friendly & Clean) */}
        <div className="rounded-xl border border-gray-100 dark:border-gray-800/80 bg-white dark:bg-gray-900/70 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-gray-900 dark:text-white">
              Recent Refills
            </h3>
            <span className="text-xs text-gray-400">Past 30 days</span>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {RECENT_ORDERS.map((ord) => (
              <div key={ord.id} className="py-3 flex items-center justify-between gap-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="3" y="2" width="14" height="16" rx="2" />
                      <line x1="6.5" y1="6" x2="13.5" y2="6" />
                      <line x1="6.5" y1="9" x2="13.5" y2="9" />
                      <line x1="6.5" y1="12" x2="10" y2="12" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                        {ord.title}
                      </span>
                      <span className="font-mono text-[10px] text-gray-400">
                        {ord.id}
                      </span>
                    </div>
                    <span className="text-[11px] text-gray-500 dark:text-gray-400 block">
                      {ord.date}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 text-right">
                  <span className="text-xs font-semibold text-gray-900 dark:text-white">
                    {ord.amount}
                  </span>
                  {getStatusBadge(ord.status)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Referral Reward Modal */}
        <Modal
          isOpen={isReferralModalOpen}
          onClose={() => setIsReferralModalOpen(false)}
          title="Refer Friends, Earn Free Refills"
        >
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Earn 1 free 19L refill credit for every 5 friends who complete their first refill order with your code.
            </p>

            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 flex items-center justify-between gap-3">
              <div>
                <span className="text-[11px] text-gray-500 dark:text-gray-400 block">
                  Your Referral Code
                </span>
                <div className="text-base font-mono font-bold text-[#0055a4] dark:text-blue-light-400 tracking-wider">
                  {profile?.referralCode || "FNW-AMA01"}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0055a4] hover:bg-[#003d7a] text-white transition shadow-sm cursor-pointer"
              >
                {copied ? "Copied!" : "Copy Code"}
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-gray-600 dark:text-gray-400">Next Free Refill</span>
                <span className="font-semibold text-[#0055a4] dark:text-blue-light-400">
                  {referralsTowardsNext} / 5 completed
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-[#0055a4] h-2 rounded-full transition-all"
                  style={{ width: `${(referralsTowardsNext / 5) * 100}%` }}
                />
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-gray-100 dark:border-gray-800">
              <button
                type="button"
                onClick={() => setIsReferralModalOpen(false)}
                className="px-4 py-2 text-xs font-medium rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      </motion.div>
    </AppLayout>
  );
}
