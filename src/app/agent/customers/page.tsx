"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Search,
  UserPlus,
  Phone,
  MessageSquare,
  MapPin,
  Droplets,
  Users,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import AgentPageHeader from "@/components/agent/AgentPageHeader";
import {
  AddCustomerModal,
  SendRefillModal,
  type AgentCustomerItem,
} from "@/components/agent/AgentModals";

export default function AgentCustomersPage() {
  const [customers, setCustomers] = useState<AgentCustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [orderCustomer, setOrderCustomer] = useState<AgentCustomerItem | null>(
    null
  );

  const loadCustomers = useCallback(async () => {
    try {
      const res = await fetch("/api/agent/stats");
      const data = await res.json();
      if (data.success && data.stats) {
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
      console.error("Failed to load customers:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.customerName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.customerCode.toLowerCase().includes(q) ||
        c.deliveryArea.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const customerPagination = usePagination(filtered, 20);

  return (
    <AppLayout role="AGENT">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-5"
      >
        <AgentPageHeader
          title="Customers"
          subtitle={`${customers.length} registered`}
          backHref="/agent"
          rightElement={
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition cursor-pointer"
            >
              <UserPlus className="size-4" />
              Add
            </button>
          }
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

        <div className="relative">
          <Search className="size-4 text-[#8E8E93] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search name, code, or phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-4 rounded-full bg-white dark:bg-[#1C1C1E] text-[14px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:shadow-none"
          />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 space-y-4 animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="size-11 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="h-3 w-44 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                </div>
                <div className="h-9 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-10 text-center shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
            <Users className="size-9 text-[#007AFF] mx-auto mb-2" />
            <p className="text-[16px] font-bold text-[#1C1C1E] dark:text-white">
              No Customers Found
            </p>
            <p className="text-[13px] text-[#8E8E93] mt-1 mb-4">
              {search
                ? `No one matches "${search}".`
                : "Add your first customer to start managing their refills."}
            </p>
            <button
              type="button"
              onClick={() => (search ? setSearch("") : setAddOpen(true))}
              className="px-5 py-2.5 rounded-full text-[13.5px] font-bold bg-[#007AFF] text-white cursor-pointer"
            >
              {search ? "Clear Search" : "Add Customer"}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {customerPagination.paginatedItems.map((c) => (
              <div
                key={c.id}
                className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-11 rounded-full bg-[#007AFF]/12 text-[#007AFF] dark:text-[#0A84FF] font-extrabold text-[17px] flex items-center justify-center shrink-0">
                      {c.customerName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[16px] font-bold text-[#1C1C1E] dark:text-white truncate">
                        {c.customerName}
                      </p>
                      <p className="text-[12px] text-[#8E8E93] truncate">
                        {c.customerCode} · {c.phone}
                      </p>
                    </div>
                  </div>

                  {c.phone && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={`tel:${c.phone}`}
                        aria-label="Call customer"
                        className="size-9 rounded-full bg-[#34C759]/12 text-[#34C759] flex items-center justify-center"
                      >
                        <Phone className="size-4" />
                      </a>
                      <a
                        href={`sms:${c.phone}`}
                        aria-label="Message customer"
                        className="size-9 rounded-full bg-[#007AFF]/12 text-[#007AFF] flex items-center justify-center"
                      >
                        <MessageSquare className="size-4" />
                      </a>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[12px] font-semibold text-[#1C1C1E] dark:text-white">
                    <MapPin className="size-3.5 text-[#007AFF]" />
                    {c.deliveryArea}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[12px] font-semibold text-[#1C1C1E] dark:text-white">
                    <Droplets className="size-3.5 text-[#30B0C7]" />
                    {c.refillsCount} refills
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setOrderCustomer(c)}
                  className="w-full py-2.5 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white text-[13.5px] font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition cursor-pointer"
                >
                  <Droplets className="size-4" />
                  Order Refill
                </button>
              </div>
            ))}
            </div>
            <DataPagination
              page={customerPagination.page}
              totalPages={customerPagination.totalPages}
              totalItems={customerPagination.totalItems}
              startItem={customerPagination.startItem}
              endItem={customerPagination.endItem}
              pageSize={customerPagination.pageSize}
              onPageChange={customerPagination.setPage}
              onPageSizeChange={customerPagination.setPageSize}
              itemLabel="customers"
            />
          </div>
        )}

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
          }}
        />
      </motion.div>
    </AppLayout>
  );
}
