"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bell, Truck } from "lucide-react";
import ManagerPageHeader from "@/components/manager/ManagerPageHeader";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import type { NotificationItem } from "@/components/header/NotificationDropdown";

export default function ManagerNotificationsView({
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
      className="space-y-5 pb-8"
    >
      <ManagerPageHeader
        title="Alerts"
        subtitle="Dispatch & stock updates"
        backHref="/manager"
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
        <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#0A84FF]/12 text-[#0A84FF] flex items-center justify-center mx-auto mb-3">
            <Bell className="w-6 h-6" />
          </div>
          <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
            All caught up
          </p>
          <p className="text-[13px] text-[#8E8E93] mt-1">
            Dispatch, stock, and dispenser alerts will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
            {pagination.paginatedItems.map((item) => (
            <div
              key={item.id}
              className="p-4 flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#0A84FF]/12 text-[#0A84FF] flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                    {item.title}
                  </p>
                  {!item.isRead && (
                    <span className="w-2 h-2 rounded-full bg-[#0A84FF] shrink-0" />
                  )}
                </div>
                <p className="text-[13px] text-[#8E8E93] mt-0.5 leading-relaxed">
                  {item.message}
                </p>
                {item.createdAt && (
                  <p className="text-[11px] text-[#8E8E93] mt-1">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                )}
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
