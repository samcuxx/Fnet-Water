"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Minus,
  Calendar,
  Clock,
  Copy,
  Check,
  Share2,
} from "lucide-react";
import Modal from "@/components/ui/Modal";
import ImageUpload from "@/components/ui/ImageUpload";

export interface AgentCustomerItem {
  id: string;
  customerName: string;
  customerCode: string;
  phone: string;
  deliveryArea: string;
  bottlesHeld: number;
  dispenserStatus: string;
  status: "ACTIVE" | "NEEDS_REFILL" | "PENDING";
  refillsCount: number;
  lastOrderDate: string;
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function AddCustomerModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (customer: AgentCustomerItem, message: string) => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [deliveryArea, setDeliveryArea] = useState("");
  const [ghanaCardNumber, setGhanaCardNumber] = useState("");
  const [ghanaCardImageUrl, setGhanaCardImageUrl] = useState("");
  const [dispenserStatus, setDispenserStatus] = useState("None (Refill Only)");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName("");
      setPhone("");
      setEmail("");
      setDeliveryArea("");
      setGhanaCardNumber("");
      setGhanaCardImageUrl("");
      setDispenserStatus("None (Refill Only)");
      setError(null);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError("Please enter the customer's full name.");
      return;
    }
    if (phone.trim().length < 9) {
      setError("Please enter a valid phone number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/agent/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email:
            email.trim() ||
            `${phone.replace(/\D/g, "")}@customer.fnetwater.com`,
          phone: phone.trim(),
          deliveryArea: deliveryArea.trim() || "Customer Address",
          ghanaCardNumber: ghanaCardNumber.trim() || undefined,
          ghanaCardImageUrl: ghanaCardImageUrl.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Could not add customer.");
        setSubmitting(false);
        return;
      }

      const created: AgentCustomerItem = {
        id: data.customer?.id || `cust_${Date.now()}`,
        customerName: data.customer?.name || name.trim(),
        customerCode: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
        phone: data.customer?.phone || phone.trim(),
        deliveryArea: deliveryArea.trim() || "Customer Address",
        bottlesHeld: 2,
        dispenserStatus,
        status: "ACTIVE",
        refillsCount: 0,
        lastOrderDate: "Just added",
      };
      onSuccess(created, data.message || `Added ${created.customerName}.`);
      onClose();
    } catch {
      setError("Network error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Customer">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-2xl bg-[#FF3B30]/12 text-[#FF3B30] text-[13px] font-semibold">
            {error}
          </div>
        )}

        <div>
          <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
            Full Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Customer full name"
            className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
              Phone
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="024 000 0000"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
              Email (Optional)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@email.com"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
            Street / Landmark
          </label>
          <input
            type="text"
            value={deliveryArea}
            onChange={(e) => setDeliveryArea(e.target.value)}
            placeholder="House number, street, or landmark"
            className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
            Ghana Card Number (Optional)
          </label>
          <input
            type="text"
            value={ghanaCardNumber}
            onChange={(e) => setGhanaCardNumber(e.target.value.toUpperCase())}
            placeholder="GHA-000000000-0"
            className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
          />
        </div>

        <ImageUpload
          value={ghanaCardImageUrl}
          onChange={setGhanaCardImageUrl}
          folder="ghana-cards"
          label="Ghana Card Photo (MinIO)"
        />

        <div>
          <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1.5">
            Water Setup
          </label>
          <div className="flex gap-2">
            {[
              { id: "Smart Rent-to-Own", label: "Rent-to-Own" },
              { id: "Customer Owned", label: "Own Dispenser" },
              { id: "None (Refill Only)", label: "Refill Only" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDispenserStatus(opt.id)}
                className={`flex-1 py-2 rounded-full text-[12px] font-bold transition cursor-pointer ${dispenserStatus === opt.id
                    ? "bg-[#007AFF] text-white"
                    : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#636366] dark:text-[#AEAEB2]"
                  }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white text-[14px] font-bold cursor-pointer disabled:opacity-50"
        >
          {submitting ? "Adding..." : "Add Customer"}
        </button>
      </form>
    </Modal>
  );
}

export function SendRefillModal({
  customer,
  onClose,
  onSent,
}: {
  customer: AgentCustomerItem | null;
  onClose: () => void;
  onSent: (customer: AgentCustomerItem, qty: number, total: number) => void;
}) {
  const [qty, setQty] = useState(2);
  const [hasEmptyExchange, setHasEmptyExchange] = useState(true);
  const [selectedDateIso, setSelectedDateIso] = useState(() =>
    toIsoDate(new Date())
  );
  const [selectedTime24, setSelectedTime24] = useState("10:00");
  const [note, setNote] = useState("");
  const [paymentSource, setPaymentSource] = useState<"COD" | "AGENT_WALLET">("COD");
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (customer) {
      setQty(2);
      setHasEmptyExchange(true);
      setSelectedDateIso(toIsoDate(new Date()));
      setSelectedTime24("10:00");
      setNote("");
      setPaymentSource("COD");
      setSubmitError(null);
      fetch("/api/agent/wallet", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => {
          if (d?.success && d.wallet) {
            setWalletBalance(Number(d.wallet.withdrawableBalanceGHS ?? 0));
          }
        })
        .catch(() => { });
    }
  }, [customer]);

  if (!customer) return null;

  const subtotal = qty * 25;
  const deposit = hasEmptyExchange ? 0 : qty * 80;
  const deliveryFee = qty >= 3 || subtotal >= 100 ? 0 : 10;
  const total = subtotal + deposit + deliveryFee;
  const earnings = qty * 5;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/agent/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          zoneCustomerId: customer.id,
          quantity: qty,
          hasEmptyBottleExchange: hasEmptyExchange,
          deliveryInstructions: note.trim() || undefined,
          paymentSource,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setSubmitError(data.error || "Could not send refill order.");
        return;
      }
      onSent(customer, qty, total);
      onClose();
    } catch {
      setSubmitError("Network error sending refill order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(customer)}
      onClose={onClose}
      title={`Send Refill · ${customer.customerName}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {submitError && (
          <div className="p-3 rounded-2xl bg-[#FF3B30]/12 text-[#FF3B30] text-[13px] font-semibold">
            {submitError}
          </div>
        )}
        {submitError && (
          <div className="p-3 rounded-2xl bg-[#FF3B30]/12 text-[#FF3B30] text-[13px] font-semibold">
            {submitError}
          </div>
        )}
        <div className="p-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-between">
          <div>
            <p className="text-[14.5px] font-bold text-[#1C1C1E] dark:text-white">
              18.9L Water Refills
            </p>
            <p className="text-[12px] font-semibold text-[#007AFF] dark:text-[#0A84FF]">
              GH₵ 25.00 each
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setQty(Math.max(1, qty - 1))}
              className="size-8 rounded-full bg-white dark:bg-[#1C1C1E] flex items-center justify-center text-[#1C1C1E] dark:text-white cursor-pointer"
            >
              <Minus className="size-4" />
            </button>
            <span className="text-[17px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums min-w-[20px] text-center">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty(qty + 1)}
              className="size-8 rounded-full bg-[#007AFF] text-white flex items-center justify-center cursor-pointer"
            >
              <Plus className="size-4" />
            </button>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-between gap-3">
          <div>
            <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white">
              Has Empty Bottle
            </p>
            <p className="text-[12px] text-[#8E8E93]">
              {hasEmptyExchange
                ? "Direct swap · No bottle fee"
                : "No empty · GH₵ 80/bottle deposit"}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={hasEmptyExchange}
            onClick={() => setHasEmptyExchange(!hasEmptyExchange)}
            className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${hasEmptyExchange
                ? "bg-[#34C759]"
                : "bg-black/15 dark:bg-white/20"
              }`}
          >
            <div
              className={`size-6 rounded-full bg-white shadow transition-transform ${hasEmptyExchange ? "translate-x-5" : "translate-x-0"
                }`}
            />
          </button>
        </div>

        <div>
          <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1.5">
            Delivery Date &amp; Time
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] cursor-pointer">
              <Calendar className="size-4 text-[#FF2D55] shrink-0" />
              <input
                type="date"
                value={selectedDateIso}
                min={toIsoDate(new Date())}
                onChange={(e) => setSelectedDateIso(e.target.value)}
                className="w-full bg-transparent text-[13px] font-semibold text-[#1C1C1E] dark:text-white focus:outline-none cursor-pointer"
              />
            </label>
            <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] cursor-pointer">
              <Clock className="size-4 text-[#FF9500] shrink-0" />
              <input
                type="time"
                value={selectedTime24}
                onChange={(e) => setSelectedTime24(e.target.value)}
                className="w-full bg-transparent text-[13px] font-semibold text-[#1C1C1E] dark:text-white focus:outline-none cursor-pointer"
              />
            </label>
          </div>
        </div>

        <div>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note for driver (optional)"
            className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[13.5px] text-[#1C1C1E] dark:text-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1.5">
            Payment Method
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPaymentSource("COD")}
              className={`py-2.5 px-3 rounded-2xl text-[12.5px] font-bold transition cursor-pointer ${paymentSource === "COD"
                  ? "bg-[#007AFF] text-white"
                  : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#8E8E93]"
                }`}
            >
              Customer Pays (COD)
            </button>
            <button
              type="button"
              onClick={() => setPaymentSource("AGENT_WALLET")}
              className={`py-2.5 px-3 rounded-2xl text-[12.5px] font-bold transition cursor-pointer ${paymentSource === "AGENT_WALLET"
                  ? "bg-[#34C759] text-white"
                  : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#8E8E93]"
                }`}
            >
              Pay with My Wallet
            </button>
          </div>
          {paymentSource === "AGENT_WALLET" && (
            <p className="text-[11.5px] text-[#8E8E93] mt-1.5 px-1">
              Available Wallet:{" "}
              <span className="font-bold text-[#1C1C1E] dark:text-white">
                GH₵ {(walletBalance ?? 0).toFixed(2)}
              </span>
            </p>
          )}
        </div>

        <div className="p-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] space-y-2 text-[13px]">
          <div className="flex justify-between">
            <span className="text-[#8E8E93]">Total to Pay</span>
            <span className="font-extrabold text-[#1C1C1E] dark:text-white">
              GH₵ {total.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-bold text-[#34C759]">Your Earnings</span>
            <span className="font-extrabold text-[#34C759]">
              +GH₵ {earnings.toFixed(2)}
            </span>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white text-[14px] font-bold cursor-pointer disabled:opacity-50"
        >
          {submitting ? "Sending..." : "Send Refill Order"}
        </button>
      </form>
    </Modal>
  );
}

export function ShareCodeModal({
  isOpen,
  onClose,
  agentCode,
  referralLink,
}: {
  isOpen: boolean;
  onClose: () => void;
  agentCode: string;
  referralLink: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink || agentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = () => {
    const msg = encodeURIComponent(
      `Order clean 18.9L water delivered to your door with F-Net Hub! Sign up with my code ${agentCode}: ${referralLink}`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Invite Code">
      <div className="text-center space-y-5 py-2">
        <div className="p-5 rounded-3xl bg-[#F2F2F7] dark:bg-[#2C2C2E]">
          <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#8E8E93]">
            Your Agent Code
          </p>
          <p className="text-[28px] font-extrabold tracking-widest text-[#007AFF] dark:text-[#0A84FF] font-mono mt-1">
            {agentCode}
          </p>
          <p className="text-[12.5px] text-[#8E8E93] mt-1">
            Earn GH₵ 5.00 on every refill bottle
          </p>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 py-3 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white text-[13.5px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {copied ? (
              <Check className="size-4 text-[#34C759]" />
            ) : (
              <Copy className="size-4 text-[#007AFF]" />
            )}
            {copied ? "Copied" : "Copy Link"}
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="flex-1 py-3 rounded-full bg-[#34C759] text-white text-[13.5px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Share2 className="size-4" />
            WhatsApp
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function AgentWithdrawModal({
  isOpen,
  onClose,
  availableBalance,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  availableBalance: number;
  onSuccess: (message: string) => void;
}) {
  const [amount, setAmount] = useState("");
  const [channel, setChannel] = useState<"MoMo" | "Bank">("MoMo");
  const [network, setNetwork] = useState("MTN");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setAmount(availableBalance > 0 ? String(Math.min(100, availableBalance)) : "");
      setChannel("MoMo");
      setNetwork("MTN");
      setAccountNumber("");
      setAccountName("");
      setNotes("");
      setError(null);
    }
  }, [isOpen, availableBalance]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setError("Please enter a valid withdrawal amount.");
      return;
    }
    if (numAmount > availableBalance) {
      setError(`Amount exceeds withdrawable balance (GH₵ ${availableBalance.toFixed(2)}).`);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/agent/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: numAmount,
          channel,
          network: channel === "MoMo" ? network : undefined,
          accountNumber: accountNumber.trim(),
          accountName: accountName.trim(),
          notes: notes.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Withdrawal request failed.");
        return;
      }
      onSuccess(data.message || "Withdrawal request submitted for approval.");
      onClose();
    } catch {
      setError("Network error submitting withdrawal request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Withdraw Commission">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-2xl bg-[#FF3B30]/12 text-[#FF3B30] text-[13px] font-semibold">
            {error}
          </div>
        )}

        <div className="p-3.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-between">
          <span className="text-[12.5px] font-semibold text-[#8E8E93]">
            Withdrawable Balance
          </span>
          <span className="text-[16px] font-extrabold text-[#1C1C1E] dark:text-white">
            GH₵ {availableBalance.toFixed(2)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(["MoMo", "Bank"] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setChannel(c)}
              className={`py-2.5 rounded-2xl text-[13px] font-bold cursor-pointer ${channel === c
                  ? "bg-[#007AFF] text-white"
                  : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#8E8E93]"
                }`}
            >
              {c === "MoMo" ? "Mobile Money" : "Bank Transfer"}
            </button>
          ))}
        </div>

        {channel === "MoMo" && (
          <div className="grid grid-cols-3 gap-2">
            {["MTN", "Telecel", "AT"].map((net) => (
              <button
                key={net}
                type="button"
                onClick={() => setNetwork(net)}
                className={`py-2 rounded-xl text-[12px] font-bold cursor-pointer ${network === net
                    ? "bg-[#34C759] text-white"
                    : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#8E8E93]"
                  }`}
              >
                {net}
              </button>
            ))}
          </div>
        )}

        <input
          type="number"
          step="0.01"
          min="1"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount (GHS)"
          className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
        />
        <input
          type="text"
          required
          value={accountNumber}
          onChange={(e) => setAccountNumber(e.target.value)}
          placeholder={channel === "MoMo" ? "MoMo Number (e.g. 024...)" : "Bank Account Number"}
          className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
        />
        <input
          type="text"
          required
          value={accountName}
          onChange={(e) => setAccountName(e.target.value)}
          placeholder="Account Holder Name"
          className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
        />
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes (optional)"
          className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
        />

        <button
          type="submit"
          disabled={submitting || availableBalance <= 0}
          className="w-full py-3 rounded-full bg-[#007AFF] text-white text-[14px] font-bold cursor-pointer disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Request Withdrawal"}
        </button>
      </form>
    </Modal>
  );
}
