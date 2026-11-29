"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Droplets,
  PackageCheck,
  Cpu,
  Gift,
  ShoppingBag,
  MapPin,
  ChevronRight,
  Phone,
  Truck,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import CustomerPageHeader from "@/components/customer/CustomerPageHeader";
import CustomerVisualHub from "@/components/customer/CustomerVisualHub";
import type { StoredAddress, StoredCustomerProfile } from "@/lib/customer-store";

interface OrderSummary {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  driverName?: string | null;
  driverPhone?: string | null;
  items?: Array<{ quantity: number; productName?: string }>;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function CustomerDashboardPage() {
  const [profile, setProfile] = useState<StoredCustomerProfile | null>(null);
  const [userName, setUserName] = useState<string>("Customer");
  const [addresses, setAddresses] = useState<StoredAddress[]>([]);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCustomerData = useCallback(async () => {
    try {
      const [profRes, addrRes, ordRes] = await Promise.all([
        fetch("/api/customer/profile"),
        fetch("/api/customer/addresses"),
        fetch("/api/orders?limit=6"),
      ]);

      const profData = await profRes.json().catch(() => null);
      if (profData?.success) {
        if (profData.customer) setProfile(profData.customer);
        if (profData.user?.name) setUserName(profData.user.name);
      }

      const addrData = await addrRes.json().catch(() => null);
      if (addrData?.success && Array.isArray(addrData.addresses)) {
        setAddresses(addrData.addresses);
      }

      const ordData = await ordRes.json().catch(() => null);
      if (ordData?.orders && Array.isArray(ordData.orders)) {
        setOrders(ordData.orders);
      } else if (Array.isArray(ordData?.data)) {
        setOrders(ordData.data);
      }
    } catch (err) {
      console.error("Failed to fetch customer dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomerData();
  }, [loadCustomerData]);

  const defaultAddress =
    addresses.find((a) => a.isDefault) || addresses[0] || null;

  const activeOrder = orders.find(
    (o) =>
      o.status === "ASSIGNED" ||
      o.status === "EN_ROUTE" ||
      o.status === "IN_TRANSIT" ||
      o.status === "PENDING"
  );

  const paidMonths = profile?.dispenserPaidMonths ?? 8;
  const totalMonths = profile?.dispenserTotalMonths ?? 12;
  const bottlesHeld = profile?.bottlesHeld ?? 4;
  const freeCredits = profile?.freeBottleBalance ?? 1;
  const firstName = userName.split(" ")[0] || "there";

  return (
    <AppLayout role="CUSTOMER">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="space-y-6"
      >
        <CustomerPageHeader
          showBrand
          title={`${getGreeting()}, ${firstName}`}
          subtitle={
            defaultAddress
              ? `${defaultAddress.areaName}${
                  defaultAddress.digitalAddress
                    ? ` · ${defaultAddress.digitalAddress}`
                    : ""
                }`
              : "Pure water delivered to your door"
          }
        />

        {/* Editorial Hero Actions directly on canvas */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/customer/order?type=refill"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-[14px] font-bold text-white bg-[#007AFF] dark:bg-[#0A84FF] hover:opacity-90 active:scale-[0.98] transition shadow-sm"
            >
              <Droplets className="size-4" />
              Quick Refill
            </Link>
            <Link
              href="/customer/order?type=non-refill"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-[14px] font-bold text-[#007AFF] dark:text-[#0A84FF] bg-white dark:bg-[#1C1C1E] hover:opacity-90 active:scale-[0.98] transition shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:shadow-none"
            >
              <ShoppingBag className="size-4" />
              Order Non-Refill
            </Link>
          </div>

          {defaultAddress && (
            <Link
              href="/customer/addresses"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/75 dark:bg-[#1C1C1E]/80 text-[12.5px] font-semibold text-[#636366] dark:text-[#AEAEB2] hover:text-[#007AFF] dark:hover:text-[#0A84FF] transition self-start sm:self-auto"
            >
              <MapPin className="size-3.5 text-[#007AFF] dark:text-[#0A84FF] shrink-0" />
              <span className="truncate max-w-[210px]">{defaultAddress.areaName}</span>
            </Link>
          )}
        </div>

        {/* Active Delivery Banner (if an order is in progress) */}
        {activeOrder && (
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="size-11 rounded-full bg-[#34C759]/12 dark:bg-[#30D158]/15 flex items-center justify-center shrink-0">
                <Truck className="size-5 text-[#34C759] dark:text-[#30D158]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white truncate">
                    Order #{activeOrder.orderNumber}
                  </p>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]">
                    {activeOrder.status.replace("_", " ")}
                  </span>
                </div>
                <p className="text-[12.5px] text-[#8E8E93] mt-0.5 truncate">
                  {activeOrder.driverName
                    ? `Driver: ${activeOrder.driverName}`
                    : "Preparing your delivery"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {activeOrder.driverPhone && (
                <a
                  href={`tel:${activeOrder.driverPhone}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-bold bg-[#34C759] dark:bg-[#30D158] text-white hover:opacity-90 transition"
                >
                  <Phone className="size-3.5" />
                  Call Driver
                </a>
              )}
              <Link
                href="/customer/orders"
                className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-[13px] font-bold bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white hover:opacity-85 transition"
              >
                Track
                <ChevronRight className="size-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Lively Animated Visuals */}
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
                <div className="h-4 w-28 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-7 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
              <div className="flex items-end justify-between gap-3 h-24 pt-2">
                {[45, 70, 55, 85, 65, 95].map((h, idx) => (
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
          <CustomerVisualHub
            bottlesHeld={bottlesHeld}
            freeCredits={freeCredits}
            paidMonths={paidMonths}
            totalMonths={totalMonths}
          />
        )}

        {/* Explore 2x2 / 4-Column Grid */}
        <section>
          <h2 className="text-[20px] font-extrabold tracking-tight text-[#1C1C1E] dark:text-white mb-3">
            Explore
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <Link
              href="/customer/order"
              className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.01] transition flex flex-col items-start gap-2"
            >
              <Droplets className="size-6 text-[#007AFF] dark:text-[#0A84FF]" />
              <div>
                <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                  Order Water
                </p>
                <p className="text-[12px] text-[#8E8E93]">
                  Refills &amp; packs
                </p>
              </div>
            </Link>

            <Link
              href="/customer/orders"
              className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.01] transition flex flex-col items-start gap-2"
            >
              <PackageCheck className="size-6 text-[#34C759] dark:text-[#30D158]" />
              <div>
                <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                  Track Orders
                </p>
                <p className="text-[12px] text-[#8E8E93]">
                  Live delivery status
                </p>
              </div>
            </Link>

            <Link
              href="/customer/dispenser"
              className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.01] transition flex flex-col items-start gap-2"
            >
              <Cpu className="size-6 text-[#FF9500] dark:text-[#FF9F0A]" />
              <div>
                <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                  Dispensers
                </p>
                <p className="text-[12px] text-[#8E8E93]">
                  {paidMonths}/{totalMonths} months paid
                </p>
              </div>
            </Link>

            <Link
              href="/customer/referrals"
              className="bg-white dark:bg-[#1C1C1E] rounded-[22px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none hover:scale-[1.01] transition flex flex-col items-start gap-2"
            >
              <Gift className="size-6 text-[#AF52DE] dark:text-[#BF5AF2]" />
              <div>
                <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                  Refer &amp; Earn
                </p>
                <p className="text-[12px] text-[#8E8E93]">
                  {freeCredits} free {freeCredits === 1 ? "refill" : "refills"}
                </p>
              </div>
            </Link>
          </div>
        </section>

        {/* Recent Orders */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[20px] font-extrabold tracking-tight text-[#1C1C1E] dark:text-white">
              Recent Orders
            </h2>
            <Link
              href="/customer/orders"
              className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#007AFF] dark:text-[#0A84FF] hover:opacity-80 transition"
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
            ) : orders.length === 0 ? (
              <div className="py-10 px-4 text-center">
                <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                  No orders yet
                </p>
                <p className="text-[13px] text-[#8E8E93] mt-1 mb-4">
                  Tap Quick Refill above to place your first water order.
                </p>
                <Link
                  href="/customer/order?type=refill"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-bold text-white bg-[#007AFF] dark:bg-[#0A84FF]"
                >
                  Order Water
                </Link>
              </div>
            ) : (
              orders.slice(0, 4).map((ord) => {
                const itemCount =
                  ord.items?.reduce((acc, i) => acc + (i.quantity || 1), 0) || 1;
                const isDelivered = ord.status === "DELIVERED";
                return (
                  <Link
                    key={ord.id}
                    href={`/customer/orders/${ord.id}/receipt`}
                    className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="size-10 rounded-full bg-[#007AFF]/10 dark:bg-[#0A84FF]/15 flex items-center justify-center shrink-0">
                        <Droplets className="size-[18px] text-[#007AFF] dark:text-[#0A84FF]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[14.5px] font-bold text-[#1C1C1E] dark:text-white truncate">
                          #{ord.orderNumber} · {itemCount}{" "}
                          {itemCount === 1 ? "item" : "items"}
                        </p>
                        <p className="text-[12px] text-[#8E8E93] mt-0.5">
                          {new Date(ord.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                          GH₵ {Number(ord.totalAmount || 0).toFixed(2)}
                        </p>
                        <span
                          className={`inline-block text-[11px] font-bold ${
                            isDelivered
                              ? "text-[#34C759] dark:text-[#30D158]"
                              : "text-[#007AFF] dark:text-[#0A84FF]"
                          }`}
                        >
                          {ord.status.replace("_", " ")}
                        </span>
                      </div>
                      <ChevronRight className="size-4 text-[#8E8E93]" />
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </section>
      </motion.div>
    </AppLayout>
  );
}
