"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Bell, Droplets, Cpu, Gift } from "lucide-react";
import CustomerPageHeader from "@/components/customer/CustomerPageHeader";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import type { NotificationItem } from "@/components/header/NotificationDropdown";

export default function CustomerNotificationsView({
  notifications: initialNotifications,
  loading,
}: {
  notifications: NotificationItem[];
  loading: boolean;
}) {
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);
  const [filter, setFilter] = useState<"ALL" | "ORDERS" | "DISPENSERS" | "REWARDS">("ALL");

  useEffect(() => {
    setNotifications(initialNotifications);
  }, [initialNotifications]);

  // Auto-mark all as read when entering Alerts (matching mobile app)
  useEffect(() => {
    const hasUnread = initialNotifications.some((n) => !n.isRead);
    if (!hasUnread) return;
    fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    })
      .then((res) => {
        if (res.ok) {
          setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        }
      })
      .catch(() => {});
  }, [initialNotifications]);

  const filtered = useMemo(() => {
    if (filter === "ALL") return notifications;
    return notifications.filter((n) => {
      const t = (n.type || "").toUpperCase();
      if (filter === "ORDERS") return t.includes("ORDER") || t.includes("DELIVERY");
      if (filter === "DISPENSERS") return t.includes("DISPENSER");
      if (filter === "REWARDS") return t.includes("REWARD") || t.includes("REFERRAL");
      return true;
    });
  }, [notifications, filter]);

  const pagination = usePagination(filtered, 20);

  const getIconMeta = (type?: string) => {
    const t = (type || "").toUpperCase();
    if (t.includes("DISPENSER")) {
      return {
        icon: Cpu,
        color: "text-[#FF9500] dark:text-[#FF9F0A]",
        bg: "bg-[#FF9500]/12 dark:bg-[#FF9F0A]/15",
      };
    }
    if (t.includes("REWARD") || t.includes("REFERRAL")) {
      return {
        icon: Gift,
        color: "text-[#AF52DE] dark:text-[#BF5AF2]",
        bg: "bg-[#AF52DE]/12 dark:bg-[#BF5AF2]/15",
      };
    }
    return {
      icon: Droplets,
      color: "text-[#007AFF] dark:text-[#0A84FF]",
      bg: "bg-[#007AFF]/12 dark:bg-[#0A84FF]/15",
    };
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <CustomerPageHeader
        title="Alerts"
        subtitle="Order updates & account activity"
        backHref="/customer"
      />

      <div className="flex items-center gap-1.5 p-1 rounded-full bg-white dark:bg-[#1C1C1E] w-fit shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:shadow-none">
        {[
          { id: "ALL" as const, label: "All" },
          { id: "ORDERS" as const, label: "Orders" },
          { id: "DISPENSERS" as const, label: "Dispensers" },
          { id: "REWARDS" as const, label: "Rewards" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition cursor-pointer ${
              filter === tab.id
                ? "bg-[#007AFF] dark:bg-[#0A84FF] text-white"
                : "text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 rounded-3xl bg-white dark:bg-[#1C1C1E] animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-10 text-center shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
          <Bell className="size-8 text-[#007AFF] dark:text-[#0A84FF] mx-auto mb-2" />
          <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
            No alerts yet
          </p>
          <p className="text-[13px] text-[#8E8E93] mt-0.5">
            Updates about your water deliveries will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-3">
            {pagination.paginatedItems.map((n) => {
            const meta = getIconMeta(n.type);
            const Icon = meta.icon;
            return (
              <div
                key={n.id}
                className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex items-start gap-3.5"
              >
                <div
                  className={`size-10 rounded-full ${meta.bg} flex items-center justify-center shrink-0`}
                >
                  <Icon className={`size-5 ${meta.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[14.5px] font-bold text-[#1C1C1E] dark:text-white truncate">
                      {n.title}
                    </p>
                    <span className="text-[11.5px] text-[#8E8E93] shrink-0">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#8E8E93] mt-1 leading-relaxed">
                    {n.message}
                  </p>
                </div>
              </div>
            );
          })}
          </div>
          <DataPagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalItems}
            startItem={pagination.startItem}
            endItem={pagination.endItem}
            pageSize={pagination.pageSize}
            onPageChange={pagination.setPage}
            onPageSizeChange={pagination.setPageSize}
            itemLabel="alerts"
          />
        </div>
      )}
    </motion.div>
  );
}
