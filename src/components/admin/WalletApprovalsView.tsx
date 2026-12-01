"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Wallet,
  CheckCircle2,
  XCircle,
  Truck,
  UserCheck,
  ArrowDownLeft,
  ArrowUpRight,
  X,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

interface DriverRemittance {
  id: string;
  reference: string;
  driverId: string;
  driverName: string;
  amount: number;
  method: string;
  notes?: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  approvedByName?: string;
  approvedByRole?: string;
  approvedAt?: string;
  createdAt: string;
}

interface AgentWithdrawal {
  id: string;
  reference: string;
  agentId: string;
  agentName: string;
  amount: number;
  channel: string;
  network?: string;
  accountNumber: string;
  accountName: string;
  notes?: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewedByName?: string;
  reviewedByRole?: string;
  reviewedAt?: string;
  createdAt: string;
}

interface AdminLedgerEntry {
  id: string;
  reference: string;
  type: "DRIVER_REMITTANCE_RECEIVED" | "AGENT_WITHDRAWAL_PAID";
  amount: number;
  counterpartyName: string;
  approvedByName: string;
  approvedByRole: string;
  description: string;
  createdAt: string;
}

interface WalletApprovalsPayload {
  adminWalletBalanceGHS: number;
  totalReceivedFromDriversGHS: number;
  totalAgentWithdrawalsPaidGHS: number;
  pendingDriverRemittances: DriverRemittance[];
  allDriverRemittances: DriverRemittance[];
  pendingAgentWithdrawals: AgentWithdrawal[];
  allAgentWithdrawals: AgentWithdrawal[];
  adminLedger: AdminLedgerEntry[];
}

export default function WalletApprovalsView({
  role,
}: {
  role: "ADMIN" | "MANAGER";
}) {
  const [data, setData] = useState<WalletApprovalsPayload>({
    adminWalletBalanceGHS: 0,
    totalReceivedFromDriversGHS: 0,
    totalAgentWithdrawalsPaidGHS: 0,
    pendingDriverRemittances: [],
    allDriverRemittances: [],
    pendingAgentWithdrawals: [],
    allAgentWithdrawals: [],
    adminLedger: [],
  });
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/wallet", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (json?.success) {
        setData(json);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 5000);
    const onFocus = () => loadData();
    const onVisibility = () => {
      if (document.visibilityState === "visible") loadData();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [loadData]);

  const handleReview = async (
    type: "DRIVER_REMITTANCE" | "AGENT_WITHDRAWAL",
    id: string,
    action: "APPROVE" | "REJECT"
  ) => {
    setProcessingId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/wallet", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, id, action }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", text: json.message || "Action failed." });
      } else {
        setData(json);
        setFeedback({ type: "ok", text: json.message || "Updated successfully." });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error processing approval." });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <AppLayout role={role}>
      <div className="space-y-6 pb-8">
        <AdminPageHeader
          title="Cash & Payouts"
          subtitle="Approve driver cash & agent payouts"
          backHref={role === "MANAGER" ? "/manager" : "/admin"}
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
            <button type="button" onClick={() => setFeedback(null)} className="p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Admin Wallet Card */}
        <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#34C759]/12 text-[#34C759] flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[12px] font-semibold text-[#8E8E93]">
                Office Wallet Balance
              </p>
              <p className="text-[28px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums">
                GH₵ {data.adminWalletBalanceGHS.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#F2F2F7] dark:border-[#2C2C2E]">
            <div>
              <p className="text-[11px] font-semibold text-[#8E8E93]">From Drivers</p>
              <p className="text-[14px] font-bold text-[#34C759] tabular-nums">
                GH₵ {data.totalReceivedFromDriversGHS.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#8E8E93]">Agent Payouts</p>
              <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                GH₵ {data.totalAgentWithdrawalsPaidGHS.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#8E8E93]">Driver Cash Waiting</p>
              <p className="text-[14px] font-bold text-[#FF9500] tabular-nums">
                {data.pendingDriverRemittances.length}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#8E8E93]">Payouts Waiting</p>
              <p className="text-[14px] font-bold text-[#0A84FF] tabular-nums">
                {data.pendingAgentWithdrawals.length}
              </p>
            </div>
          </div>
        </div>

        {/* Driver Cash Sent */}
        <section className="space-y-3">
          <h2 className="text-[16px] font-bold text-[#1C1C1E] dark:text-white px-1">
            Driver Cash Sent ({data.pendingDriverRemittances.length} waiting)
          </h2>
          {loading ? (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 text-[13px] text-[#8E8E93]">
              Loading...
            </div>
          ) : data.pendingDriverRemittances.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 text-[13px] text-[#8E8E93]">
              No pending driver cash handovers.
            </div>
          ) : (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {data.pendingDriverRemittances.map((r) => (
                <div key={r.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-2xl bg-[#0A84FF]/12 text-[#0A84FF] flex items-center justify-center shrink-0">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14.5px] font-semibold text-[#1C1C1E] dark:text-white">
                        {r.driverName} · GH₵ {r.amount.toFixed(2)}
                      </p>
                      <p className="text-[12px] text-[#8E8E93] mt-0.5">
                        {r.method} · {r.reference} · {new Date(r.createdAt).toLocaleString()}
                        {r.notes ? ` · ${r.notes}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={processingId === r.id}
                      onClick={() => handleReview("DRIVER_REMITTANCE", r.id, "APPROVE")}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#34C759] text-white text-[12px] font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={processingId === r.id}
                      onClick={() => handleReview("DRIVER_REMITTANCE", r.id, "REJECT")}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FF3B30]/12 text-[#FF3B30] text-[12px] font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Agent Payout Requests */}
        <section className="space-y-3">
          <h2 className="text-[16px] font-bold text-[#1C1C1E] dark:text-white px-1">
            Agent Payout Requests ({data.pendingAgentWithdrawals.length} waiting)
          </h2>
          {data.pendingAgentWithdrawals.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 text-[13px] text-[#8E8E93]">
              No pending agent withdrawal requests.
            </div>
          ) : (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {data.pendingAgentWithdrawals.map((w) => (
                <div key={w.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-2xl bg-[#AF52DE]/12 text-[#AF52DE] flex items-center justify-center shrink-0">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14.5px] font-semibold text-[#1C1C1E] dark:text-white">
                        {w.agentName} · GH₵ {w.amount.toFixed(2)}
                      </p>
                      <p className="text-[12px] text-[#8E8E93] mt-0.5">
                        {w.channel}
                        {w.network ? ` (${w.network})` : ""} · {w.accountNumber} ({w.accountName}) · {w.reference}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={processingId === w.id}
                      onClick={() => handleReview("AGENT_WITHDRAWAL", w.id, "APPROVE")}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#34C759] text-white text-[12px] font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={processingId === w.id}
                      onClick={() => handleReview("AGENT_WITHDRAWAL", w.id, "REJECT")}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FF3B30]/12 text-[#FF3B30] text-[12px] font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Money History */}
        <section className="space-y-3">
          <h2 className="text-[16px] font-bold text-[#1C1C1E] dark:text-white px-1">
            Money History ({data.adminLedger.length})
          </h2>
          {data.adminLedger.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 text-[13px] text-[#8E8E93]">
              Approved driver cash handovers and agent payouts will appear here.
            </div>
          ) : (
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {data.adminLedger.map((entry) => {
                const isCredit = entry.amount >= 0;
                return (
                  <div key={entry.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div
                        className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                          isCredit
                            ? "bg-[#34C759]/12 text-[#34C759]"
                            : "bg-[#FF9500]/12 text-[#FF9500]"
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-semibold text-[#1C1C1E] dark:text-white break-words">
                          {entry.description}
                        </p>
                        <p className="text-[11.5px] text-[#8E8E93]">
                          {entry.reference} · {new Date(entry.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[14px] font-bold tabular-nums shrink-0 ${
                        isCredit ? "text-[#34C759]" : "text-[#1C1C1E] dark:text-white"
                      }`}
                    >
                      {isCredit ? "+" : "-"}GH₵ {Math.abs(entry.amount).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
