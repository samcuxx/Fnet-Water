"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import AppLayout from "@/components/layout/AppLayout";
import CustomerPageHeader from "@/components/customer/CustomerPageHeader";
import OrderReceipt from "@/components/invoice/OrderReceipt";
import type { StoredOrder } from "@/lib/order-store";

export default function ReceiptViewClient({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<StoredOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrder() {
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        const data = await res.json();
        if (data.success && data.order) {
          setOrder(data.order);
        } else {
          setError(data.message || data.error || "Order not found.");
        }
      } catch {
        setError("Failed to load receipt.");
      } finally {
        setLoading(false);
      }
    }
    loadOrder();
  }, [orderId]);

  return (
    <AppLayout role="CUSTOMER">
      <div className="max-w-3xl mx-auto space-y-5 pb-12">
        <div className="print:hidden">
          <CustomerPageHeader
            title="Order Receipt"
            subtitle={order ? `#${order.orderNumber}` : "Payment details"}
            backHref="/customer/orders"
          />
        </div>

        {loading ? (
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-6 space-y-4 animate-pulse">
            <div className="h-6 w-40 rounded-lg bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="h-24 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="h-32 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
          </div>
        ) : error || !order ? (
          <div className="p-8 text-center text-[13.5px] font-semibold text-[#FF3B30] bg-[#FF3B30]/12 rounded-3xl">
            {error || "Receipt not found."}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <OrderReceipt order={order} />
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
