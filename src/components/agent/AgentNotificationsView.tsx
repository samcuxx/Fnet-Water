"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bell, Users } from "lucide-react";
import AgentPageHeader from "@/components/agent/AgentPageHeader";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import type { NotificationItem } from "@/components/header/NotificationDropdown";

export default function AgentNotificationsView({
  notifications: initialNotifications,
  loading,
}: {
  notifications: NotificationItem[];
  loading: boolean;
}) {
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);
  const pagination = usePagination(notifications, 20);

  useEffect(() => {
    setNotifications(initialNotifications);
  }, [initialNotifications]);

  // Auto-mark all as read when entering Alerts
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <AgentPageHeader
        title="Alerts"
        subtitle="Customer & commission updates"
        backHref="/agent"
      />

      {loading ? (
        <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-40 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-3 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-2.5 w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-10 text-center shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
          <Bell className="size-8 text-[#FF9500] mx-auto mb-2" />
          <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
            No alerts yet
          </p>
          <p className="text-[13px] text-[#8E8E93] mt-0.5">
            Updates about your customers and earnings will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-3">
            {pagination.paginatedItems.map((n) => (
            <div
              key={n.id}
              className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex items-start gap-3.5"
            >
              <div className="size-10 rounded-full bg-[#007AFF]/12 flex items-center justify-center shrink-0">
                <Users className="size-5 text-[#007AFF] dark:text-[#0A84FF]" />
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
          ))}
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
            itemLabel="notifications"
          />
        </div>
      )}
    </motion.div>
  );
}
