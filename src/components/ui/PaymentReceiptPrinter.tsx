"use client";

import React, { useEffect, useState } from "react";
import { Droplets } from "lucide-react";
import {
  ReceiptPrinter,
  type ReceiptPrinterStage,
} from "@/components/ui/ReceiptPrinter";

export interface ReceiptLineItem {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface PaymentReceiptPrinterProps {
  /** Whether the payment verification is still in flight. */
  isProcessing?: boolean;
  /** Title shown on the printer LCD screen once complete. */
  title?: string;
  /** Subtitle shown on the printer LCD screen. */
  subtitle?: string;
  /** Receipt header title on the thermal paper. */
  receiptTitle?: string;
  /** Formatted amount string (e.g. "GH₵ 125.00"). */
  amountLabel: string;
  /** Reference or order number. */
  referenceLabel?: string;
  /** Line items printed on the thermal receipt. */
  rows: ReceiptLineItem[];
  /** Status badge text printed at bottom of paper. */
  badgeText?: string;
  /** Optional action buttons rendered below the printer. */
  actions?: React.ReactNode;
}

export default function PaymentReceiptPrinter({
  isProcessing = false,
  title = "Payment Confirmed",
  subtitle = "F-Net Water Hub • Official Receipt",
  receiptTitle = "PAYMENT RECEIPT",
  amountLabel,
  referenceLabel,
  rows,
  badgeText = "VERIFIED & PAID",
  actions,
}: PaymentReceiptPrinterProps) {
  const [stage, setStage] = useState<ReceiptPrinterStage>(
    isProcessing ? "processing" : "printing",
  );

  useEffect(() => {
    if (isProcessing) {
      setStage("processing");
      return;
    }

    setStage("printing");
    const timer = setTimeout(() => {
      setStage("complete");
    }, 1800);

    return () => clearTimeout(timer);
  }, [isProcessing]);

  return (
    <div className="flex flex-col items-center w-full">
      <ReceiptPrinter.Root stage={stage} feedMotion="stepped">
        <ReceiptPrinter.Machine>
          <ReceiptPrinter.Header>
            <div className="flex items-center gap-2">
              <div className="size-6 rounded-lg bg-[#0A84FF]/20 border border-[#0A84FF]/40 flex items-center justify-center text-[#0A84FF]">
                <Droplets className="size-3.5" />
              </div>
              <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-zinc-400">
                F-NET TERMINAL
              </span>
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              <span
                className={`size-2 rounded-full ${
                  stage === "complete"
                    ? "bg-[#30D158] shadow-[0_0_8px_#30D158]"
                    : "bg-[#0A84FF] animate-pulse shadow-[0_0_8px_#0A84FF]"
                }`}
              />
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                {stage === "complete" ? "READY" : "BUSY"}
              </span>
            </div>
          </ReceiptPrinter.Header>

          <ReceiptPrinter.Screen>
            <div className="space-y-2.5">
              <ReceiptPrinter.Status />
              <div className="pt-1 border-t border-white/10 flex items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-white truncate">
                    {stage === "processing" ? "Verifying Transaction..." : title}
                  </p>
                  <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                    {subtitle}
                  </p>
                </div>
                <span className="text-[16px] font-extrabold text-[#30D158] tabular-nums shrink-0">
                  {amountLabel}
                </span>
              </div>
            </div>
          </ReceiptPrinter.Screen>
        </ReceiptPrinter.Machine>

        <ReceiptPrinter.Output>
          <ReceiptPrinter.Paper>
            <div className="text-center border-b border-dashed border-zinc-300 pb-3.5 mb-3.5">
              <p className="text-[12px] font-bold tracking-[0.18em] text-zinc-900">
                F-NET WATER HUB
              </p>
              <p className="text-[10px] text-zinc-500 mt-0.5 tracking-widest">
                {receiptTitle}
              </p>
              {referenceLabel && (
                <p className="text-[11px] font-bold text-zinc-800 mt-1.5">
                  {referenceLabel}
                </p>
              )}
            </div>

            <div className="space-y-2 text-[11.5px]">
              {rows.map((row, idx) => (
                <div
                  key={`${row.label}-${idx}`}
                  className="flex items-start justify-between gap-3"
                >
                  <span className="text-zinc-500 shrink-0">{row.label}</span>
                  <span
                    className={`text-right font-semibold break-all ${
                      row.highlight ? "text-[#0A84FF]" : "text-zinc-900"
                    }`}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-zinc-300 mt-4 pt-3.5 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                TOTAL
              </span>
              <span className="text-[16px] font-extrabold text-zinc-950 tabular-nums">
                {amountLabel}
              </span>
            </div>

            <div className="mt-4 pt-3 border-t border-dashed border-zinc-300 text-center space-y-1">
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-widest bg-emerald-500/15 text-emerald-700">
                {badgeText}
              </span>
              <p className="text-[10px] text-zinc-500 pt-1">
                Thank you for choosing F-Net Water Hub
              </p>
            </div>
          </ReceiptPrinter.Paper>
        </ReceiptPrinter.Output>
      </ReceiptPrinter.Root>

      {actions && stage === "complete" && (
        <div className="w-full max-w-sm space-y-2.5 -mt-2">{actions}</div>
      )}
    </div>
  );
}
