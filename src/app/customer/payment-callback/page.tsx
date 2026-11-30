"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { XCircle, FileText } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import PaymentReceiptPrinter from "@/components/ui/PaymentReceiptPrinter";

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

  const amountStr = transactionData
    ? `GH₵ ${Number(transactionData.amount ?? 0).toFixed(2)}`
    : orderData
      ? `GH₵ ${Number(orderData.totalAmount ?? 0).toFixed(2)}`
      : "Paid";

  const receiptRows = [
    ...(orderData
      ? [{ label: "Order", value: `#${orderData.orderNumber}`, highlight: true }]
      : []),
    ...(transactionData?.type === "DISPENSER_INSTALLMENT"
      ? [{ label: "Payment", value: "Dispenser Installment" }]
      : [{ label: "Payment", value: "Water Order" }]),
    {
      label: "Date",
      value: new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    },
    { label: "Status", value: "Verified" },
  ];

  return (
    <div className="max-w-lg mx-auto py-8 px-4">
      {loading ? (
        <PaymentReceiptPrinter
          isProcessing={true}
          title="Checking Payment"
          subtitle="Please wait while we confirm your payment"
          amountLabel="..."
          rows={[]}
        />
      ) : success ? (
        <PaymentReceiptPrinter
          isProcessing={false}
          title="Payment Confirmed!"
          subtitle={message || "Transaction verified via Paystack"}
          receiptTitle={
            transactionData?.type === "DISPENSER_INSTALLMENT"
              ? "INSTALLMENT RECEIPT"
              : "PAYMENT RECEIPT"
          }
          amountLabel={amountStr}
          referenceLabel={reference ? `REF: ${reference}` : undefined}
          rows={receiptRows}
          badgeText="VERIFIED & PAID"
          actions={
            <div className="space-y-2.5 text-center">
              {orderData && (
                <Link
                  href={`/customer/orders/${orderData.id}/receipt`}
                  className="w-full py-3 rounded-full text-[14px] font-bold text-white bg-[#007AFF] dark:bg-[#0A84FF] flex items-center justify-center gap-2 hover:opacity-90 transition"
                >
                  <FileText className="size-4" />
                  View Full Receipt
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
          }
        />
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
