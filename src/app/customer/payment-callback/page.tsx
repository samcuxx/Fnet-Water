"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, FileText } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";

function CallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const reference = searchParams.get("reference") || searchParams.get("trxref");

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");
  const [errorDetails, setErrorDetails] = useState("");
  const [transactionData, setTransactionData] = useState<any>(null);
  const [orderData, setOrderData] = useState<any>(null);

  useEffect(() => {
    if (!reference) {
      setLoading(false);
      setErrorDetails("No payment reference found.");
      return;
    }

    async function verify() {
      try {
        const res = await fetch(
          `/api/payments/verify?reference=${encodeURIComponent(reference!)}`
        );
        const data = await res.json();

        if (res.ok && data.success) {
          setSuccess(true);
          setMessage(data.message || "Payment confirmed.");
          setTransactionData(data.transaction);
          setOrderData(data.order);
        } else {
          setSuccess(false);
          setErrorDetails(
            data.error || "Payment could not be verified. Please try again."
          );
        }
      } catch {
        setSuccess(false);
        setErrorDetails("Network error while checking payment.");
      } finally {
        setLoading(false);
      }
    }

    verify();
  }, [reference]);

  return (
    <div className="max-w-lg mx-auto py-10 px-4">
      {loading ? (
        <div className="p-8 text-center bg-white dark:bg-[#1C1C1E] rounded-3xl shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none space-y-4">
          <div className="size-16 rounded-full mx-auto border-4 border-[#007AFF]/20 border-t-[#007AFF] animate-spin" />
          <div className="space-y-1.5">
            <h2 className="text-[20px] font-extrabold text-[#1C1C1E] dark:text-white">
              Checking Payment
            </h2>
            <p className="text-[13px] text-[#8E8E93]">
              Please wait while we confirm your payment.
            </p>
          </div>
        </div>
      ) : success ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-7 text-center bg-white dark:bg-[#1C1C1E] rounded-3xl shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none space-y-5"
        >
          <div className="size-16 rounded-full bg-[#34C759]/15 flex items-center justify-center mx-auto">
            <CheckCircle2 className="size-9 text-[#34C759] dark:text-[#30D158]" />
          </div>

          <div>
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]">
              Verified
            </span>
            <h2 className="text-[22px] font-extrabold text-[#1C1C1E] dark:text-white mt-2">
              Payment Confirmed!
            </h2>
            <p className="text-[13px] text-[#8E8E93] mt-1">{message}</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[13px] space-y-2 text-left">
            <div className="flex justify-between items-center">
              <span className="text-[#8E8E93]">Reference</span>
              <span className="font-mono font-bold text-[#1C1C1E] dark:text-white">
                {reference}
              </span>
            </div>
            {transactionData && (
              <div className="flex justify-between items-center">
                <span className="text-[#8E8E93]">Amount Paid</span>
                <span className="font-extrabold text-[#34C759] dark:text-[#30D158] tabular-nums">
                  GH₵ {transactionData.amount.toFixed(2)}
                </span>
              </div>
            )}
            {orderData && (
              <div className="flex justify-between items-center">
                <span className="text-[#8E8E93]">Order</span>
                <span className="font-bold text-[#007AFF] dark:text-[#0A84FF]">
                  #{orderData.orderNumber}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-1">
            {orderData && (
              <Link
                href={`/customer/orders/${orderData.id}/receipt`}
                className="w-full py-3 rounded-full text-[14px] font-bold text-white bg-[#007AFF] dark:bg-[#0A84FF] flex items-center justify-center gap-2 hover:opacity-90 transition"
              >
                <FileText className="size-4" />
                View Receipt
              </Link>
            )}

            {transactionData?.type === "DISPENSER_INSTALLMENT" && (
              <Link
                href="/customer/dispenser"
                className="w-full py-3 rounded-full text-[14px] font-bold text-white bg-[#007AFF] dark:bg-[#0A84FF] flex items-center justify-center hover:opacity-90 transition"
              >
                Back to Dispensers
              </Link>
            )}

            {orderData && (
              <Link
                href="/customer/orders"
                className="w-full py-3 rounded-full text-[14px] font-bold bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white block hover:opacity-85 transition"
              >
                Track My Orders
              </Link>
            )}

            <Link
              href="/customer"
              className="w-full py-2 text-[13px] font-semibold text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white block"
            >
              Return Home
            </Link>
          </div>
        </motion.div>
      ) : (
        <div className="p-7 text-center bg-white dark:bg-[#1C1C1E] rounded-3xl shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none space-y-5">
          <div className="size-16 rounded-full bg-[#FF3B30]/15 flex items-center justify-center mx-auto">
            <XCircle className="size-9 text-[#FF3B30]" />
          </div>

          <div>
            <h2 className="text-[20px] font-extrabold text-[#1C1C1E] dark:text-white">
              Payment Not Completed
            </h2>
            <p className="text-[13px] text-[#FF3B30] mt-1 max-w-sm mx-auto">
              {errorDetails}
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => router.back()}
              className="w-full py-3 rounded-full text-[14px] font-bold text-white bg-[#007AFF] dark:bg-[#0A84FF] cursor-pointer"
            >
              Try Again
            </button>

            <Link
              href="/customer/order"
              className="w-full py-3 rounded-full text-[14px] font-bold bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white block"
            >
              Back to Order Water
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PaymentCallbackPage() {
  return (
    <AppLayout role="CUSTOMER">
      <Suspense
        fallback={
          <div className="max-w-lg mx-auto py-16 text-center text-[13px] text-[#8E8E93]">
            Checking payment...
          </div>
        }
      >
        <CallbackContent />
      </Suspense>
    </AppLayout>
  );
}
