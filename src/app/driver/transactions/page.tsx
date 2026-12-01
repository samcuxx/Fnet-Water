"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Send,
  X,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import DriverPageHeader from "@/components/driver/DriverPageHeader";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";

interface DriverTx {
  id: string;
  reference: string;
  type: "COD_COLLECTION" | "CASH_REMITTANCE";
  amount: number;
  description: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED";
  approvedByName?: string;
  approvedByRole?: string;
  createdAt: string;
}

interface DriverWallet {
  cashInHandGHS: number;
  remittableCashGHS: number;
  totalCodCollectedGHS: number;
  totalRemittedGHS: number;
  pendingRemittanceGHS: number;
  transactions: DriverTx[];
}

export default function DriverTransactionsPage() {
  const [wallet, setWallet] = useState<DriverWallet>({
    cashInHandGHS: 0,
    remittableCashGHS: 0,
    totalCodCollectedGHS: 0,
    totalRemittedGHS: 0,
    pendingRemittanceGHS: 0,
    transactions: [],
  });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"Cash at Depot" | "MoMo" | "Bank">("Cash at Depot");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadWallet = useCallback(async () => {
    try {
      const res = await fetch("/api/driver/wallet", { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (data?.success && data.wallet) {
        setWallet(data.wallet);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWallet();
    const timer = setInterval(loadWallet, 5000);
    const onFocus = () => loadWallet();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadWallet]);

  const openRemitModal = () => {
    setAmount(wallet.remittableCashGHS > 0 ? String(wallet.remittableCashGHS) : "");
    setMethod("Cash at Depot");
    setNotes("");
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/driver/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(amount),
          method,
          notes: notes.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setFeedback({ type: "err", text: data.error || "Could not submit remittance." });
      } else {
        if (data.wallet) setWallet(data.wallet);
        setModalOpen(false);
        setFeedback({
          type: "ok",
          text: data.message || "Cash handover submitted for Manager/Admin approval.",
        });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error submitting remittance." });
    } finally {
      setSubmitting(false);
    }
  };

  const txPagination = usePagination(wallet.transactions, 20);

  return (
    <AppLayout role="DRIVER">
      <div className="space-y-5 pb-8">
        <DriverPageHeader
          title="Transactions"
          subtitle="Cash collected & sent to office"
          backHref="/driver"
          rightElement={
            <button
              type="button"
              onClick={openRemitModal}
              disabled={wallet.remittableCashGHS <= 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A84FF] text-white text-[13px] font-semibold disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Send Cash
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
            <button type="button" onClick={() => setFeedback(null)} className="p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Driver Cash Wallet Summary */}
        <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#0A84FF]/12 text-[#0A84FF] flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[12px] font-semibold text-[#8E8E93]">
                  Cash With You
                </p>
                <p className="text-[28px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums">
                  GH₵ {wallet.cashInHandGHS.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#F2F2F7] dark:border-[#2C2C2E]">
            <div>
              <p className="text-[11px] font-semibold text-[#8E8E93]">Cash Collected</p>
              <p className="text-[14px] font-bold text-[#34C759] tabular-nums">
                GH₵ {wallet.totalCodCollectedGHS.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#8E8E93]">Waiting Approval</p>
              <p className="text-[14px] font-bold text-[#FF9500] tabular-nums">
                GH₵ {wallet.pendingRemittanceGHS.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#8E8E93]">Sent to Office</p>
              <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                GH₵ {wallet.totalRemittedGHS.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Transactions List */}
        {loading ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-8 text-center text-[13px] text-[#8E8E93]">
            Loading transactions...
          </div>
        ) : wallet.transactions.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center">
            <Wallet className="w-8 h-8 text-[#8E8E93] mx-auto mb-2" />
            <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
              No cash transactions yet
            </p>
            <p className="text-[13px] text-[#8E8E93] mt-1">
              COD payments collected from customers and cash handovers to Admin/Manager will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {txPagination.paginatedItems.map((tx) => {
                const isCredit = tx.type === "COD_COLLECTION";
                return (
                  <div key={tx.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                          isCredit
                            ? "bg-[#34C759]/12 text-[#34C759]"
                            : "bg-[#FF9500]/12 text-[#FF9500]"
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft className="w-5 h-5" />
                        ) : (
                          <ArrowUpRight className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14.5px] font-semibold text-[#1C1C1E] dark:text-white break-words">
                          {tx.description}
                        </p>
                        <p className="text-[12px] text-[#8E8E93] mt-0.5">
                          {tx.reference} · {new Date(tx.createdAt).toLocaleString()}
                          {tx.approvedByName
                            ? ` · Approved by ${tx.approvedByName} (${tx.approvedByRole})`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p
                        className={`text-[14.5px] font-bold tabular-nums ${
                          isCredit
                            ? "text-[#34C759]"
                            : "text-[#1C1C1E] dark:text-white"
                        }`}
                      >
                        {isCredit ? "+" : "-"}GH₵ {Math.abs(tx.amount).toFixed(2)}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                          tx.status === "APPROVED" || tx.status === "COMPLETED"
                            ? "text-[#34C759]"
                            : tx.status === "REJECTED"
                            ? "text-[#FF3B30]"
                            : "text-[#FF9500]"
                        }`}
                      >
                        {tx.status === "APPROVED" || tx.status === "COMPLETED" ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : tx.status === "REJECTED" ? (
                          <XCircle className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {tx.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <DataPagination
              page={txPagination.page}
              totalPages={txPagination.totalPages}
              totalItems={txPagination.totalItems}
              startItem={txPagination.startItem}
              endItem={txPagination.endItem}
              pageSize={txPagination.pageSize}
              onPageChange={txPagination.setPage}
              onPageSizeChange={txPagination.setPageSize}
              itemLabel="transactions"
            />
          </div>
        )}

        {modalOpen && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <form
              onSubmit={handleSubmit}
              className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[18px] font-bold text-[#1C1C1E] dark:text-white">
                    Send Cash to Office
                  </h3>
                  <p className="text-[12.5px] text-[#8E8E93]">
                    Available Cash: GH₵ {wallet.remittableCashGHS.toFixed(2)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#8E8E93]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(["Cash at Depot", "MoMo", "Bank"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMethod(m)}
                    className={`py-2.5 px-2 rounded-2xl text-[12px] font-bold cursor-pointer ${
                      method === m
                        ? "bg-[#0A84FF] text-white"
                        : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#8E8E93]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <input
                type="number"
                step="0.01"
                min="1"
                max={wallet.remittableCashGHS}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount (GHS)"
                className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Handover note (optional)"
                className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
              />

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 h-11 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 h-11 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold disabled:opacity-50"
                >
                  {submitting ? "Sending..." : "Send Money"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
