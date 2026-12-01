"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  UserCheck,
  Plus,
  Pencil,
  Trash2,
  X,
  ShieldCheck,
  ShieldAlert,
  Eye,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import ImageUpload from "@/components/ui/ImageUpload";

interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  customerCode?: string;
  status?: string;
  ghanaCardNumber?: string;
  ghanaCardImageUrl?: string;
  ghanaCardVerified?: boolean;
}

export default function CustomersManagementView({
  role,
}: {
  role: "ADMIN" | "MANAGER";
}) {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerRecord | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [ghanaCardNumber, setGhanaCardNumber] = useState("");
  const [ghanaCardImageUrl, setGhanaCardImageUrl] = useState("");
  const [ghanaCardVerified, setGhanaCardVerified] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewCustomer, setPreviewCustomer] = useState<CustomerRecord | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadCustomers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/customers", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (json?.success && Array.isArray(json.customers)) {
        setCustomers(json.customers);
      }
    } catch {
      // keep existing
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      `${c.name} ${c.email} ${c.phone} ${c.customerCode || ""} ${c.ghanaCardNumber || ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [customers, search]);

  const openCreate = () => {
    setEditingCustomer(null);
    setName("");
    setEmail("");
    setPhone("");
    setGhanaCardNumber("");
    setGhanaCardImageUrl("");
    setGhanaCardVerified(false);
    setModalOpen(true);
  };

  const openEdit = (c: CustomerRecord) => {
    setEditingCustomer(c);
    setName(c.name);
    setEmail(c.email);
    setPhone(c.phone);
    setGhanaCardNumber(c.ghanaCardNumber || "");
    setGhanaCardImageUrl(c.ghanaCardImageUrl || "");
    setGhanaCardVerified(Boolean(c.ghanaCardVerified));
    setModalOpen(true);
  };

  const handleToggleStatus = async (c: CustomerRecord) => {
    const nextStatus = c.status === "INACTIVE" ? "ACTIVE" : "INACTIVE";
    try {
      const res = await fetch("/api/admin/customers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId: c.id, status: nextStatus }),
      });
      if (res.ok) await loadCustomers();
    } catch {
      // ignore
    }
  };

  const handleToggleGhanaCardVerify = async (c: CustomerRecord) => {
    const nextVerified = !c.ghanaCardVerified;
    try {
      const res = await fetch("/api/admin/customers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: c.id,
          ghanaCardVerified: nextVerified,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setFeedback({
          type: "ok",
          text: `${c.name}'s Ghana Card marked as ${nextVerified ? "Verified" : "Unverified"}.`,
        });
        if (previewCustomer?.id === c.id) {
          setPreviewCustomer({ ...c, ghanaCardVerified: nextVerified });
        }
        await loadCustomers();
      }
    } catch {
      setFeedback({ type: "err", text: "Could not update verification status." });
    }
  };

  const handleDelete = async (c: CustomerRecord) => {
    try {
      const res = await fetch(
        `/api/admin/customers?customerId=${encodeURIComponent(c.id)}`,
        { method: "DELETE" }
      );
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setFeedback({ type: "ok", text: `${c.name} removed.` });
        await loadCustomers();
      } else {
        setFeedback({ type: "err", text: json.message || "Could not delete customer." });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error deleting customer." });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/customers", {
        method: editingCustomer ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingCustomer
            ? {
                customerId: editingCustomer.id,
                name,
                email,
                phone,
                ghanaCardNumber,
                ghanaCardImageUrl,
                ghanaCardVerified,
              }
            : {
                name,
                email,
                phone,
                ghanaCardNumber,
                ghanaCardImageUrl,
                ghanaCardVerified,
              }
        ),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", text: json.message || "Could not save customer." });
      } else {
        setFeedback({
          type: "ok",
          text: editingCustomer ? "Customer updated." : "Customer added.",
        });
        setModalOpen(false);
        await loadCustomers();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error saving customer." });
    } finally {
      setSaving(false);
    }
  };

  const customerPagination = usePagination(filtered, 20);

  return (
    <AppLayout role={role}>
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="Customers"
          subtitle={`${customers.length} registered accounts`}
          backHref={role === "MANAGER" ? "/manager" : "/admin"}
          rightElement={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A84FF] text-white text-[13px] font-semibold active:scale-95 transition-transform cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Customer
            </button>
          }
        />

        {feedback && (
          <div
            className={`rounded-2xl px-4 py-3 text-[13px] font-medium flex items-center justify-between ${
              feedback.type === "ok"
                ? "bg-[#34C759]/12 text-[#34C759]"
                : "bg-[#FF3B30]/12 text-[#FF3B30]"
            }`}
          >
            <span>{feedback.text}</span>
            <button onClick={() => setFeedback(null)} className="p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="relative">
          <Search className="w-4 h-4 text-[#8E8E93] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name, phone, code, Ghana Card..."
            className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white dark:bg-[#1C1C1E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none"
          />
        </div>

        {loading ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] animate-pulse">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="space-y-2">
                    <div className="h-4 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="h-3 w-48 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                </div>
                <div className="h-6 w-16 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center">
            <UserCheck className="w-8 h-8 text-[#8E8E93] mx-auto mb-2" />
            <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
              No matching customers
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {customerPagination.paginatedItems.map((c) => {
                const active = c.status !== "INACTIVE";
                const hasCard = Boolean(c.ghanaCardNumber || c.ghanaCardImageUrl);
                return (
                  <div
                    key={c.id}
                    className="p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-full bg-[#30B0C7]/12 text-[#30B0C7] font-bold text-[15px] flex items-center justify-center shrink-0">
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white break-words">
                            {c.name}
                          </p>
                          {c.customerCode && (
                            <span className="px-2 py-0.5 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[11px] font-semibold text-[#8E8E93]">
                              {c.customerCode}
                            </span>
                          )}
                          {c.ghanaCardVerified ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#34C759]/12 text-[#34C759] text-[11px] font-semibold">
                              <ShieldCheck className="w-3 h-3" />
                              ID Verified
                            </span>
                          ) : hasCard ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FF9500]/12 text-[#FF9500] text-[11px] font-semibold">
                              <ShieldAlert className="w-3 h-3" />
                              Pending ID
                            </span>
                          ) : null}
                        </div>
                        <p className="text-[12.5px] text-[#8E8E93] break-all mt-0.5">
                          {c.phone} · {c.email}
                          {c.ghanaCardNumber ? ` · Ghana Card: ${c.ghanaCardNumber}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                      {c.ghanaCardImageUrl && (
                        <button
                          type="button"
                          onClick={() => setPreviewCustomer(c)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0A84FF]/12 text-[#0A84FF] text-[11.5px] font-semibold"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Card
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleToggleGhanaCardVerify(c)}
                        className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold ${
                          c.ghanaCardVerified
                            ? "bg-[#34C759]/12 text-[#34C759]"
                            : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#8E8E93]"
                        }`}
                      >
                        {c.ghanaCardVerified ? "Verified" : "Verify ID"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(c)}
                        className={`px-3 py-1 rounded-full text-[11.5px] font-semibold ${
                          active
                            ? "bg-[#34C759]/12 text-[#34C759]"
                            : "bg-[#FF3B30]/12 text-[#FF3B30]"
                        }`}
                      >
                        {active ? "Active" : "Inactive"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        aria-label={`Edit ${c.name}`}
                        className="w-8 h-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#1C1C1E] dark:text-white"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        aria-label={`Delete ${c.name}`}
                        className="w-8 h-8 rounded-full bg-[#FF3B30]/12 flex items-center justify-center text-[#FF3B30]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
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

        {modalOpen && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <form
              onSubmit={handleSubmit}
              className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[18px] font-bold text-[#1C1C1E] dark:text-white">
                  {editingCustomer ? "Edit Customer" : "Add Customer"}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#8E8E93]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                />
                <input
                  type="text"
                  value={ghanaCardNumber}
                  onChange={(e) => setGhanaCardNumber(e.target.value.toUpperCase())}
                  placeholder="Ghana Card Number (e.g. GHA-000000000-0)"
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                />
                <ImageUpload
                  value={ghanaCardImageUrl}
                  onChange={setGhanaCardImageUrl}
                  folder="ghana-cards"
                  label="Ghana Card Photo (MinIO)"
                />
                <label className="flex items-center justify-between px-3 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] cursor-pointer">
                  <span className="text-[13.5px] font-medium text-[#1C1C1E] dark:text-white">
                    Mark Ghana Card as Verified
                  </span>
                  <input
                    type="checkbox"
                    checked={ghanaCardVerified}
                    onChange={(e) => setGhanaCardVerified(e.target.checked)}
                    className="w-4 h-4 accent-[#34C759]"
                  />
                </label>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 h-11 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 h-11 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingCustomer ? "Save Changes" : "Create"}
                </button>
              </div>
            </form>
          </div>
        )}

        {previewCustomer && (
          <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[17px] font-bold text-[#1C1C1E] dark:text-white">
                    {previewCustomer.name}
                  </h3>
                  <p className="text-[12.5px] text-[#8E8E93]">
                    {previewCustomer.ghanaCardNumber || "No card number recorded"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewCustomer(null)}
                  className="w-8 h-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#8E8E93]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {previewCustomer.ghanaCardImageUrl && (
                <div className="rounded-2xl overflow-hidden bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewCustomer.ghanaCardImageUrl}
                    alt={`${previewCustomer.name} Ghana Card`}
                    className="w-full max-h-72 object-contain"
                  />
                </div>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleGhanaCardVerify(previewCustomer)}
                  className={`flex-1 h-11 rounded-full text-[14px] font-semibold ${
                    previewCustomer.ghanaCardVerified
                      ? "bg-[#FF9500]/15 text-[#FF9500]"
                      : "bg-[#34C759] text-white"
                  }`}
                >
                  {previewCustomer.ghanaCardVerified ? "Revoke Verification" : "Approve & Verify"}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewCustomer(null)}
                  className="px-5 h-11 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
