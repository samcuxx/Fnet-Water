"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  KeyRound,
  Copy,
  Check,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import CompactRingStrip from "@/components/ui/CompactRingStrip";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import type { AdminOtpItem } from "@/lib/auth-store";

type OtpFilter = "ALL" | "PENDING" | "VERIFIED" | "EXPIRED";

export default function AdminOtpCodesPage() {
  const [codes, setCodes] = useState<AdminOtpItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<OtpFilter>("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadOtpCodes = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await fetch("/api/admin/otp-codes", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (json?.success && Array.isArray(json.codes)) {
        setCodes(json.codes);
      }
    } catch {
      // keep existing
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOtpCodes();
  }, [loadOtpCodes]);

  const counts = useMemo(() => {
    const pending = codes.filter((c) => c.status === "PENDING").length;
    const verified = codes.filter((c) => c.status === "VERIFIED").length;
    const expired = codes.filter((c) => c.status === "EXPIRED").length;
    return { total: codes.length, pending, verified, expired };
  }, [codes]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return codes.filter((item) => {
      if (filter !== "ALL" && item.status !== filter) return false;
      if (!q) return true;
      return (
        item.phone.toLowerCase().includes(q) ||
        item.otpCode.toLowerCase().includes(q)
      );
    });
  }, [codes, filter, search]);

  const handleCopy = async (item: AdminOtpItem) => {
    try {
      await navigator.clipboard.writeText(item.otpCode);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const verifiedPct =
    counts.total > 0
      ? Math.round(((counts.verified + counts.pending) / counts.total) * 100)
      : 100;
  const otpPagination = usePagination(filtered, 20);

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="OTP Codes"
          subtitle="Live phone verification codes & status"
          backHref="/admin"
          rightElement={
            <button
              type="button"
              onClick={() => loadOtpCodes(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-white dark:bg-[#1C1C1E] text-[13px] font-semibold text-[#1C1C1E] dark:text-white border border-black/[0.06] dark:border-white/[0.08] hover:opacity-85 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          }
        />

        {!loading && (
          <CompactRingStrip
            percent={verifiedPct}
            ringColor="#0A84FF"
            title="OTP Verification Activity"
            subtitle={`${counts.total} recent codes`}
            chips={[
              { label: "Active", value: counts.pending, color: "#0A84FF" },
              { label: "Verified", value: counts.verified, color: "#34C759" },
              { label: "Expired", value: counts.expired, color: "#8E8E93" },
            ]}
          />
        )}

        {/* Search & Filter Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8E8E93] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search phone number or OTP code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 pl-10 pr-4 rounded-full bg-white dark:bg-[#1C1C1E] text-[14px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(
              [
                { id: "ALL", label: `All (${counts.total})` },
                { id: "PENDING", label: `Active (${counts.pending})` },
                { id: "VERIFIED", label: `Verified (${counts.verified})` },
                { id: "EXPIRED", label: `Expired (${counts.expired})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold whitespace-nowrap transition cursor-pointer ${
                  filter === tab.id
                    ? "bg-[#0A84FF] text-white"
                    : "bg-white dark:bg-[#1C1C1E] text-[#8E8E93]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* OTP List */}
        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-4 h-20"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center space-y-2">
            <KeyRound className="w-8 h-8 text-[#8E8E93] mx-auto" />
            <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
              No OTP Codes Found
            </p>
            <p className="text-[13px] text-[#8E8E93]">
              Verification codes sent during sign-up or OTP login will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {otpPagination.paginatedItems.map((item) => {
              const isCopied = copiedId === item.id;
              return (
                <div
                  key={item.id}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                        item.status === "VERIFIED"
                          ? "bg-[#34C759]/12 text-[#34C759]"
                          : item.status === "PENDING"
                          ? "bg-[#0A84FF]/12 text-[#0A84FF]"
                          : "bg-[#8E8E93]/15 text-[#8E8E93]"
                      }`}
                    >
                      {item.status === "VERIFIED" ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : item.status === "PENDING" ? (
                        <Clock className="w-5 h-5" />
                      ) : (
                        <XCircle className="w-5 h-5" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                          {item.phone}
                        </p>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            item.status === "VERIFIED"
                              ? "bg-[#34C759]/12 text-[#34C759]"
                              : item.status === "PENDING"
                              ? "bg-[#0A84FF]/12 text-[#0A84FF]"
                              : "bg-[#8E8E93]/15 text-[#8E8E93]"
                          }`}
                        >
                          {item.status === "VERIFIED"
                            ? "Verified"
                            : item.status === "PENDING"
                            ? "Active"
                            : "Expired"}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#8E8E93] mt-0.5">
                        Sent {new Date(item.createdAt).toLocaleString()} · Expires{" "}
                        {new Date(item.expiresAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <span className="px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[13px] sm:text-[16px] font-extrabold tracking-[0.15em] sm:tracking-[0.2em] text-[#1C1C1E] dark:text-white tabular-nums">
                      {item.otpCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 h-8 sm:h-10 rounded-full bg-[#0A84FF]/12 text-[#0A84FF] text-[11.5px] sm:text-[12.5px] font-bold hover:bg-[#0A84FF]/20 transition cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
            </div>
            <DataPagination
              page={otpPagination.page}
              totalPages={otpPagination.totalPages}
              totalItems={otpPagination.totalItems}
              startItem={otpPagination.startItem}
              endItem={otpPagination.endItem}
              pageSize={otpPagination.pageSize}
              onPageChange={otpPagination.setPage}
              onPageSizeChange={otpPagination.setPageSize}
              itemLabel="OTP codes"
            />
          </div>
        )}
      </div>
    </AppLayout>
  );
}
