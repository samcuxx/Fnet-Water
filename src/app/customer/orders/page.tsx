"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Search,
  Droplets,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  Phone,
  FileText,
  Plus,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import CustomerPageHeader from "@/components/customer/CustomerPageHeader";
import Modal from "@/components/ui/Modal";
import OrderReceipt from "@/components/invoice/OrderReceipt";
import type { StoredOrder, OrderStatus } from "@/lib/order-store";

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedOrder, setSelectedOrder] = useState<StoredOrder | null>(null);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState<StoredOrder | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      if (data.success && data.orders) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error("Failed to load customer orders:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    const q = search.toLowerCase().trim();
    return orders.filter((o) => {
      const matchesSearch =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.deliveryAddressText.toLowerCase().includes(q) ||
        o.items.some((it) => it.productName.toLowerCase().includes(q));

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE"
          ? o.status === "PENDING" ||
            o.status === "ASSIGNED" ||
            o.status === "OUT_FOR_DELIVERY"
          : o.status === statusFilter);

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const getStatusMeta = (status: OrderStatus) => {
    switch (status) {
      case "DELIVERED":
        return {
          label: "Delivered",
          color: "text-[#34C759] dark:text-[#30D158]",
          bg: "bg-[#34C759]/12 dark:bg-[#30D158]/15",
          icon: CheckCircle2,
        };
      case "OUT_FOR_DELIVERY":
        return {
          label: "On the Way",
          color: "text-[#007AFF] dark:text-[#0A84FF]",
          bg: "bg-[#007AFF]/12 dark:bg-[#0A84FF]/15",
          icon: Truck,
        };
      case "ASSIGNED":
        return {
          label: "Driver Assigned",
          color: "text-[#30B0C7] dark:text-[#64D2FF]",
          bg: "bg-[#30B0C7]/12 dark:bg-[#64D2FF]/15",
          icon: Truck,
        };
      case "CANCELLED":
        return {
          label: "Cancelled",
          color: "text-[#FF3B30] dark:text-[#FF453A]",
          bg: "bg-[#FF3B30]/12 dark:bg-[#FF453A]/15",
          icon: XCircle,
        };
      default:
        return {
          label: "Order Placed",
          color: "text-[#FF9500] dark:text-[#FF9F0A]",
          bg: "bg-[#FF9500]/12 dark:bg-[#FF9F0A]/15",
          icon: Clock,
        };
    }
  };

  const orderPagination = usePagination(filteredOrders, 20);

  return (
    <AppLayout role="CUSTOMER">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-5"
      >
        <CustomerPageHeader
          title="Track Orders"
          subtitle="Live delivery updates & receipts"
          backHref="/customer"
          rightElement={
            <Link
              href="/customer/order"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition"
            >
              <Plus className="size-4" />
              Order
            </Link>
          }
        />

        {/* Pill Search & Status Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="size-4 text-[#8E8E93] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search order number, item, or area"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 pl-10 pr-4 rounded-full bg-white dark:bg-[#1C1C1E] text-[14px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:shadow-none"
            />
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-full bg-white dark:bg-[#1C1C1E] shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:shadow-none overflow-x-auto">
            {[
              { id: "ALL", label: "All" },
              { id: "ACTIVE", label: "Active" },
              { id: "DELIVERED", label: "Delivered" },
              { id: "CANCELLED", label: "Cancelled" },
            ].map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-[#007AFF] dark:bg-[#0A84FF] text-white"
                      : "text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 rounded-3xl bg-white dark:bg-[#1C1C1E] animate-pulse"
              />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-10 text-center shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
            <Droplets className="size-9 text-[#007AFF] dark:text-[#0A84FF] mx-auto mb-3" />
            <p className="text-[16px] font-bold text-[#1C1C1E] dark:text-white">
              No orders found
            </p>
            <p className="text-[13px] text-[#8E8E93] mt-1 mb-4">
              {search
                ? `No orders match "${search}".`
                : "Your water deliveries will appear here once placed."}
            </p>
            <Link
              href="/customer/order"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13.5px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white"
            >
              Order Water
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {orderPagination.paginatedItems.map((order) => {
              const meta = getStatusMeta(order.status);
              const StatusIcon = meta.icon;
              const itemSummary = order.items
                .map((i) => `${i.quantity}× ${i.productName}`)
                .join(", ");

              return (
                <div
                  key={order.id}
                  className="p-4 sm:p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`size-11 rounded-full ${meta.bg} flex items-center justify-center shrink-0`}
                      >
                        <StatusIcon className={`size-5 ${meta.color}`} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[16px] font-extrabold text-[#1C1C1E] dark:text-white">
                            #{order.orderNumber}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${meta.bg} ${meta.color}`}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-[13px] text-[#8E8E93] mt-0.5 truncate">
                          {itemSummary}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-[16px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums">
                        GH₵ {order.totalAmount.toFixed(2)}
                      </p>
                      <p className="text-[11.5px] text-[#8E8E93]">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-black/[0.05] dark:border-white/[0.06]">
                    <p className="text-[12.5px] text-[#8E8E93] truncate max-w-md">
                      {order.deliveryAddressText}
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrder(order);
                          setIsTrackingModalOpen(true);
                        }}
                        className="px-4 py-1.5 rounded-full text-[12.5px] font-bold bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white cursor-pointer"
                      >
                        Track
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReceiptOrder(order);
                          setIsReceiptModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-[12.5px] font-bold bg-[#007AFF]/12 dark:bg-[#0A84FF]/15 text-[#007AFF] dark:text-[#0A84FF] cursor-pointer"
                      >
                        <FileText className="size-3.5" />
                        Receipt
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            </div>
            <DataPagination
              page={orderPagination.page}
              totalPages={orderPagination.totalPages}
              totalItems={orderPagination.totalItems}
              startItem={orderPagination.startItem}
              endItem={orderPagination.endItem}
              pageSize={orderPagination.pageSize}
              onPageChange={orderPagination.setPage}
              onPageSizeChange={orderPagination.setPageSize}
              itemLabel="orders"
            />
          </div>
        )}

        {/* Tracking Timeline Modal */}
        <Modal
          isOpen={isTrackingModalOpen}
          onClose={() => setIsTrackingModalOpen(false)}
          title={
            selectedOrder
              ? `Order #${selectedOrder.orderNumber}`
              : "Delivery Status"
          }
        >
          {selectedOrder && (
            <div className="space-y-4">
              {[
                { key: "PENDING", title: "Order Placed", desc: "We received your order" },
                {
                  key: "ASSIGNED",
                  title: "Driver Assigned",
                  desc: selectedOrder.assignedDriverName
                    ? `${selectedOrder.assignedDriverName} will deliver your water`
                    : "Matching a driver nearby",
                },
                {
                  key: "OUT_FOR_DELIVERY",
                  title: "On the Way",
                  desc: "Your water is heading to you",
                },
                {
                  key: "DELIVERED",
                  title: "Delivered",
                  desc: "Completed",
                },
              ].map((step, i) => {
                const orderRank =
                  selectedOrder.status === "DELIVERED"
                    ? 3
                    : selectedOrder.status === "OUT_FOR_DELIVERY"
                    ? 2
                    : selectedOrder.status === "ASSIGNED"
                    ? 1
                    : 0;
                const done = i <= orderRank && selectedOrder.status !== "CANCELLED";
                return (
                  <div key={step.key} className="flex items-start gap-3">
                    <div
                      className={`size-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        done
                          ? "bg-[#34C759] text-white"
                          : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#8E8E93]"
                      }`}
                    >
                      <CheckCircle2 className="size-3.5" />
                    </div>
                    <div>
                      <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white">
                        {step.title}
                      </p>
                      <p className="text-[12px] text-[#8E8E93]">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Modal>

        {/* Receipt Modal */}
        <Modal
          isOpen={isReceiptModalOpen}
          onClose={() => setIsReceiptModalOpen(false)}
          title="Order Receipt"
          className="max-w-2xl"
        >
          {receiptOrder && (
            <OrderReceipt
              order={receiptOrder}
              onClose={() => setIsReceiptModalOpen(false)}
            />
          )}
        </Modal>
      </motion.div>
    </AppLayout>
  );
}
