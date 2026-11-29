"use client";

import React, { useState, useEffect, useCallback, Suspense, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Plus,
  Minus,
  MapPin,
  Calendar,
  Clock,
  Gift,
  CheckCircle2,
  Smartphone,
  CreditCard,
  Banknote,
  LocateFixed,
  X,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import CustomerPageHeader from "@/components/customer/CustomerPageHeader";
import Modal from "@/components/ui/Modal";
import type { StoredProduct } from "@/lib/product-store";
import type {
  StoredAddress,
  StoredCustomerProfile,
  AddressCategory,
} from "@/lib/customer-store";
import type { PaymentMethod } from "@/lib/order-store";

interface CartState {
  [productId: string]: number;
}

type ProductFilter = "ALL" | "REFILL" | "BULK";

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function mapTimeToDeliverySlot(
  time24: string
): "Morning (8am - 12pm)" | "Afternoon (12pm - 4pm)" | "Evening (4pm - 7pm)" {
  const hour = parseInt(time24.split(":")[0] || "10", 10);
  if (hour < 12) return "Morning (8am - 12pm)";
  if (hour < 16) return "Afternoon (12pm - 4pm)";
  return "Evening (4pm - 7pm)";
}

function getProductImage(prod: StoredProduct): string {
  if (prod.image && prod.image.startsWith("/")) {
    return prod.image;
  }
  const name = prod.name.toLowerCase();
  if (prod.id === "prod_002" || prod.id === "prod_003" || name.includes("pack")) {
    return "/images/product/fnet-water-bottles-pack.jpg";
  }
  if (name.includes("dispenser")) {
    return "/images/product/fnet-smart-dispenser.jpg";
  }
  return "/images/product/fnet-18l-bottle.jpg";
}

function OrderWaterInner() {
  const searchParams = useSearchParams();
  const orderType = searchParams.get("type"); // "refill" | "non-refill"

  const [products, setProducts] = useState<StoredProduct[]>([]);
  const [addresses, setAddresses] = useState<StoredAddress[]>([]);
  const [profile, setProfile] = useState<StoredCustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const [productFilter, setProductFilter] = useState<ProductFilter>(
    orderType === "non-refill"
      ? "BULK"
      : orderType === "refill"
      ? "REFILL"
      : "ALL"
  );
  const [cart, setCart] = useState<CartState>(
    orderType === "non-refill" ? { prod_005: 1 } : { prod_001: 2 }
  );
  const [hasEmptyBottleExchange, setHasEmptyBottleExchange] = useState(true);
  const [redeemFreeBottle, setRedeemFreeBottle] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [selectedDateIso, setSelectedDateIso] = useState<string>(() =>
    toIsoDate(new Date())
  );
  const [selectedTime24, setSelectedTime24] = useState<string>("10:00");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("MOBILE_MONEY");

  // Inline Add Address Modal
  const [isAddAddressModalOpen, setIsAddAddressModalOpen] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationDetectedText, setLocationDetectedText] = useState<string | null>(
    null
  );
  const [newAddressCategory, setNewAddressCategory] =
    useState<AddressCategory>("HOME");
  const [newAreaName, setNewAreaName] = useState("");
  const [newDigitalAddress, setNewDigitalAddress] = useState("");
  const [newDeliveryInstructions, setNewDeliveryInstructions] = useState("");
  const [newAddressError, setNewAddressError] = useState<string | null>(null);
  const [isSavingAddress, setIsSavingAddress] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittingStatus, setSubmittingStatus] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<any | null>(null);

  useEffect(() => {
    if (orderType === "non-refill") {
      setProductFilter("BULK");
      setCart({ prod_005: 1 });
    } else if (orderType === "refill") {
      setProductFilter("REFILL");
      setCart({ prod_001: 2 });
    }
  }, [orderType]);

  const loadData = useCallback(async () => {
    try {
      const [prodRes, addrRes, profRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/customer/addresses"),
        fetch("/api/customer/profile"),
      ]);

      const prodData = await prodRes.json().catch(() => null);
      if (prodData?.success && prodData.products) {
        setProducts(prodData.products);
      }

      const addrData = await addrRes.json().catch(() => null);
      if (addrData?.success && addrData.addresses) {
        setAddresses(addrData.addresses);
        const def = addrData.addresses.find((a: StoredAddress) => a.isDefault);
        if (def) setSelectedAddressId(def.id);
        else if (addrData.addresses.length > 0)
          setSelectedAddressId(addrData.addresses[0].id);
      }

      const profData = await profRes.json().catch(() => null);
      if (profData?.success && profData.customer) {
        setProfile(profData.customer);
      }
    } catch (err) {
      console.error("Failed to load ordering data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleQuantityChange = (productId: string, delta: number) => {
    setCart((prev) => {
      const current = prev[productId] || 0;
      const next = Math.max(0, current + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: next };
    });
  };

  const filteredProducts = useMemo(() => {
    if (productFilter === "ALL") return products;
    if (productFilter === "REFILL") {
      return products.filter(
        (p) => p.id === "prod_001" || p.name.toLowerCase().includes("refill")
      );
    }
    return products.filter(
      (p) => p.id !== "prod_001" && !p.name.toLowerCase().includes("refill")
    );
  }, [products, productFilter]);

  const totalItemsCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const refillBottlesCount = cart["prod_001"] || 0;
  const nonRefillBottlesCount = cart["prod_005"] || 0;

  const subtotal = Object.entries(cart).reduce((sum, [pId, qty]) => {
    const prod = products.find((p) => p.id === pId);
    return sum + (prod ? prod.price * qty : 0);
  }, 0);

  const depositFee =
    !hasEmptyBottleExchange && refillBottlesCount > 0
      ? refillBottlesCount * 80.0
      : 0.0;

  const deliveryFee =
    subtotal >= 100 ||
    refillBottlesCount + nonRefillBottlesCount >= 3 ||
    totalItemsCount === 0
      ? 0.0
      : 10.0;

  const discountAmount =
    redeemFreeBottle &&
    (profile?.freeBottleBalance ?? 0) > 0 &&
    refillBottlesCount > 0
      ? 25.0
      : 0.0;

  const totalAmount = Math.max(
    0,
    subtotal + depositFee + deliveryFee - discountAmount
  );

  const handleDetectGPS = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setNewAddressError(
        "Location is not supported by your browser. Please type your address."
      );
      return;
    }

    setIsDetectingLocation(true);
    setNewAddressError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const latPart = Math.abs(Math.round(latitude * 100));
        const lngPart = Math.abs(Math.round(longitude * 1000))
          .toString()
          .padStart(4, "0")
          .slice(-4);
        const generatedCode = `GH-${latPart}-${lngPart}`;

        let detectedArea = `GPS Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 3500);
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
            { signal: controller.signal }
          );
          clearTimeout(timeoutId);
          if (res.ok) {
            const data = await res.json();
            const a = data.address || {};
            const road = a.road || a.suburb || a.neighbourhood || a.quarter;
            const city = a.city || a.town || a.county || "";
            if (road) {
              detectedArea = city ? `${road}, ${city}` : road;
            }
          }
        } catch {
          // keep coordinate label
        }

        setNewDigitalAddress(generatedCode);
        if (!newAreaName) setNewAreaName(detectedArea);
        setLocationDetectedText(
          `Captured: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
        );
        setIsDetectingLocation(false);
      },
      () => {
        setNewAddressError(
          "Could not get your location. Allow location access or type your address."
        );
        setIsDetectingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 9000 }
    );
  };

  const handleSaveNewAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewAddressError(null);
    setIsSavingAddress(true);

    try {
      const res = await fetch("/api/customer/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: newAddressCategory,
          areaName: newAreaName,
          digitalAddress: newDigitalAddress,
          deliveryInstructions: newDeliveryInstructions,
          isDefault: true,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setNewAddressError(data.message || "Failed to save location.");
        setIsSavingAddress(false);
        return;
      }

      const saved: StoredAddress = data.address;
      setAddresses((prev) => [saved, ...prev]);
      setSelectedAddressId(saved.id);
      setIsAddAddressModalOpen(false);
      setNewAreaName("");
      setNewDigitalAddress("");
      setNewDeliveryInstructions("");
      setLocationDetectedText(null);
    } catch {
      setNewAddressError("Network error occurred.");
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (totalItemsCount === 0) {
      setErrorMessage("Please choose at least one item to order.");
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);
    setSubmittingStatus("Placing your order...");

    try {
      const orderItems = Object.entries(cart).map(([productId, quantity]) => ({
        productId,
        quantity,
      }));

      const scheduledDate = new Date(`${selectedDateIso}T${selectedTime24}:00`);
      const matchedSlot = mapTimeToDeliverySlot(selectedTime24);
      const scheduleTag = `Requested: ${selectedDateIso} at ${selectedTime24}`;
      const combinedInstructions = deliveryInstructions.trim()
        ? `${scheduleTag} · ${deliveryInstructions.trim()}`
        : scheduleTag;

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: orderItems,
          deliveryAddressId: selectedAddressId || (addresses[0]?.id ?? ""),
          deliverySlot: matchedSlot,
          deliveryDate: isNaN(scheduledDate.getTime())
            ? new Date().toISOString()
            : scheduledDate.toISOString(),
          deliveryInstructions: combinedInstructions,
          hasEmptyBottleExchange,
          redeemFreeRefill: redeemFreeBottle,
          paymentMethod,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMessage(data.message || "Failed to place order.");
        setIsSubmitting(false);
        return;
      }

      if (paymentMethod === "CASH_ON_DELIVERY" || totalAmount === 0) {
        setConfirmedOrder(data.order);
        setIsSubmitting(false);
        return;
      }

      setSubmittingStatus("Opening secure payment...");
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const initRes = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: totalAmount,
          type: "WATER_ORDER",
          orderId: data.order.id,
          orderNumber: data.order.orderNumber,
          callbackUrl: `${origin}/customer/payment-callback`,
        }),
      });

      const initData = await initRes.json();
      if (!initRes.ok || !initData.success || !initData.authorizationUrl) {
        setErrorMessage(
          initData.error ||
            "Could not connect to payment provider. Please try again."
        );
        setIsSubmitting(false);
        return;
      }

      window.location.href = initData.authorizationUrl;
    } catch {
      setErrorMessage("Network error occurred. Please try again.");
      setIsSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <AppLayout role="CUSTOMER">
        <div className="max-w-lg mx-auto py-8">
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-8 text-center shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none space-y-5">
            <div className="size-16 rounded-full bg-[#34C759]/15 flex items-center justify-center mx-auto">
              <CheckCircle2 className="size-9 text-[#34C759] dark:text-[#30D158]" />
            </div>
            <div>
              <h2 className="text-[24px] font-extrabold text-[#1C1C1E] dark:text-white">
                Order Placed!
              </h2>
              <p className="text-[14px] text-[#8E8E93] mt-1">
                Order #{confirmedOrder.orderNumber} has been received and will be
                assigned to a driver shortly.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href="/customer/orders"
                className="flex-1 py-3 px-5 rounded-full text-[14px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition"
              >
                Track Order
              </Link>
              <button
                type="button"
                onClick={() => setConfirmedOrder(null)}
                className="flex-1 py-3 px-5 rounded-full text-[14px] font-bold bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white hover:opacity-85 transition cursor-pointer"
              >
                Order Again
              </button>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout role="CUSTOMER">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <CustomerPageHeader
          title="Order Water"
          subtitle="Pick your bottles, delivery time & payment"
          backHref="/customer"
        />

        {errorMessage && (
          <div className="bg-[#FF3B30]/12 text-[#FF3B30] dark:text-[#FF453A] px-4 py-3 rounded-2xl text-[13.5px] font-semibold flex items-center justify-between">
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="p-1 cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        )}

        {/* Category Filter Pills (always visible above skeleton) */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "ALL" as ProductFilter, label: "All Products" },
            { id: "REFILL" as ProductFilter, label: "19L Refills" },
            { id: "BULK" as ProductFilter, label: "Packs & Bulk" },
          ].map((f) => {
            const active = productFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setProductFilter(f.id)}
                className={`px-4 py-2 rounded-full text-[13px] font-bold transition cursor-pointer ${
                  active
                    ? "bg-[#007AFF] dark:bg-[#0A84FF] text-white"
                    : "bg-white dark:bg-[#1C1C1E] text-[#636366] dark:text-[#AEAEB2] hover:text-[#1C1C1E] dark:hover:text-white"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Products + Options + Schedule */}
          <div className="lg:col-span-7 space-y-5">
            {/* Products Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-56 rounded-3xl bg-white dark:bg-[#1C1C1E] animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {filteredProducts.map((prod) => {
                  const qty = cart[prod.id] || 0;
                  const selected = qty > 0;
                  return (
                    <div
                      key={prod.id}
                      className={`rounded-3xl p-4 transition shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col justify-between ${
                        selected
                          ? "bg-[#007AFF]/[0.07] dark:bg-[#0A84FF]/15 ring-2 ring-[#007AFF]/40 dark:ring-[#0A84FF]/50"
                          : "bg-white dark:bg-[#1C1C1E]"
                      }`}
                    >
                      <div>
                        <div className="relative w-full h-32 rounded-2xl overflow-hidden bg-[#F2F2F7] dark:bg-[#2C2C2E] mb-3">
                          <Image
                            src={getProductImage(prod)}
                            alt={prod.name}
                            fill
                            sizes="240px"
                            className="object-cover"
                          />
                        </div>
                        <h3 className="text-[15px] font-bold text-[#1C1C1E] dark:text-white leading-snug">
                          {prod.name}
                        </h3>
                        <p className="text-[12px] text-[#8E8E93] mt-0.5">
                          per {prod.unit}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3 mt-2">
                        <span className="text-[17px] font-extrabold text-[#007AFF] dark:text-[#0A84FF] tabular-nums">
                          GH₵ {prod.price.toFixed(0)}
                        </span>

                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(prod.id, 1)}
                            aria-label={`Add ${prod.name}`}
                            className="size-9 rounded-full bg-[#007AFF]/12 dark:bg-[#0A84FF]/20 text-[#007AFF] dark:text-[#0A84FF] flex items-center justify-center hover:scale-105 transition cursor-pointer"
                          >
                            <Plus className="size-4" />
                          </button>
                        ) : (
                          <div className="flex items-center gap-2.5 px-2 py-1 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white">
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(prod.id, -1)}
                              className="size-6 rounded-full flex items-center justify-center hover:bg-white/15 cursor-pointer"
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <span className="text-[13.5px] font-extrabold tabular-nums min-w-[16px] text-center">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(prod.id, 1)}
                              className="size-6 rounded-full flex items-center justify-center hover:bg-white/15 cursor-pointer"
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Empty Bottle Exchange & Free Refill */}
            {refillBottlesCount > 0 && (
              <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                      Returning Empty Bottles?
                    </p>
                    <p className="text-[12.5px] text-[#8E8E93] mt-0.5">
                      {hasEmptyBottleExchange
                        ? "Direct swap · No bottle deposit fee"
                        : "Adds GH₵ 80 refundable deposit per bottle"}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={hasEmptyBottleExchange}
                    onClick={() =>
                      setHasEmptyBottleExchange(!hasEmptyBottleExchange)
                    }
                    className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                      hasEmptyBottleExchange
                        ? "bg-[#34C759]"
                        : "bg-black/15 dark:bg-white/20"
                    }`}
                  >
                    <div
                      className={`size-6 rounded-full bg-white shadow transition-transform ${
                        hasEmptyBottleExchange
                          ? "translate-x-5"
                          : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {(profile?.freeBottleBalance ?? 0) > 0 && (
                  <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="size-9 rounded-full bg-[#AF52DE]/12 dark:bg-[#BF5AF2]/20 flex items-center justify-center shrink-0">
                        <Gift className="size-4 text-[#AF52DE] dark:text-[#BF5AF2]" />
                      </div>
                      <div>
                        <p className="text-[14.5px] font-bold text-[#1C1C1E] dark:text-white">
                          Use Free Refill ({profile?.freeBottleBalance})
                        </p>
                        <p className="text-[12px] text-[#8E8E93]">
                          Saves GH₵ 25.00 on this order
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={redeemFreeBottle}
                      onClick={() => setRedeemFreeBottle(!redeemFreeBottle)}
                      className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                        redeemFreeBottle
                          ? "bg-[#AF52DE]"
                          : "bg-black/15 dark:bg-white/20"
                      }`}
                    >
                      <div
                        className={`size-6 rounded-full bg-white shadow transition-transform ${
                          redeemFreeBottle ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Delivery Address */}
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
              <div className="flex items-center justify-between mb-3.5">
                <h3 className="text-[16px] font-bold text-[#1C1C1E] dark:text-white">
                  Delivery Address
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddAddressModalOpen(true)}
                  className="text-[13px] font-bold text-[#007AFF] dark:text-[#0A84FF] hover:opacity-80 transition cursor-pointer"
                >
                  + Add Address
                </button>
              </div>

              {addresses.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setIsAddAddressModalOpen(true)}
                  className="w-full py-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[13.5px] font-semibold text-[#007AFF] dark:text-[#0A84FF] cursor-pointer"
                >
                  Tap to add delivery address
                </button>
              ) : (
                <div className="space-y-2">
                  {addresses.map((addr) => {
                    const selected = selectedAddressId === addr.id;
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={`w-full flex items-center gap-3 p-3.5 rounded-2xl text-left transition cursor-pointer ${
                          selected
                            ? "bg-[#007AFF]/10 dark:bg-[#0A84FF]/15"
                            : "bg-[#F2F2F7] dark:bg-[#2C2C2E]"
                        }`}
                      >
                        <MapPin
                          className={`size-4 shrink-0 ${
                            selected
                              ? "text-[#007AFF] dark:text-[#0A84FF]"
                              : "text-[#8E8E93]"
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white truncate">
                            {addr.areaName}
                          </p>
                          {addr.digitalAddress && (
                            <p className="text-[12px] text-[#8E8E93] truncate">
                              {addr.digitalAddress}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Schedule + Payment + Summary */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-6">
            {/* Delivery Date & Time */}
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none space-y-3.5">
              <h3 className="text-[16px] font-bold text-[#1C1C1E] dark:text-white">
                Delivery Schedule
              </h3>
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

              <textarea
                rows={2}
                value={deliveryInstructions}
                onChange={(e) => setDeliveryInstructions(e.target.value)}
                placeholder="Optional note for driver (gate code, landmark)..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[13px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none resize-none"
              />
            </div>

            {/* Payment Method */}
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none space-y-3">
              <h3 className="text-[16px] font-bold text-[#1C1C1E] dark:text-white">
                Payment
              </h3>
              <div className="space-y-2">
                {[
                  {
                    id: "MOBILE_MONEY" as PaymentMethod,
                    label: "Mobile Money",
                    sub: "MTN, Telecel, AT",
                    icon: Smartphone,
                    color: "text-[#FF9500]",
                  },
                  {
                    id: "CARD" as PaymentMethod,
                    label: "Card",
                    sub: "Visa / Mastercard",
                    icon: CreditCard,
                    color: "text-[#007AFF] dark:text-[#0A84FF]",
                  },
                  {
                    id: "CASH_ON_DELIVERY" as PaymentMethod,
                    label: "Cash on Delivery",
                    sub: "Pay driver when delivered",
                    icon: Banknote,
                    color: "text-[#34C759] dark:text-[#30D158]",
                  },
                ].map((pm) => {
                  const Icon = pm.icon;
                  const active = paymentMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`w-full flex items-center gap-3 p-3.5 rounded-2xl text-left transition cursor-pointer ${
                        active
                          ? "bg-[#007AFF]/10 dark:bg-[#0A84FF]/15 ring-1 ring-[#007AFF]/40"
                          : "bg-[#F2F2F7] dark:bg-[#2C2C2E]"
                      }`}
                    >
                      <Icon className={`size-5 shrink-0 ${pm.color}`} />
                      <div className="flex-1">
                        <p className="text-[13.5px] font-bold text-[#1C1C1E] dark:text-white">
                          {pm.label}
                        </p>
                        <p className="text-[11.5px] text-[#8E8E93]">{pm.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Order Summary & Place Order */}
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none space-y-3">
              <div className="flex justify-between text-[13.5px]">
                <span className="text-[#8E8E93]">Subtotal</span>
                <span className="font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                  GH₵ {subtotal.toFixed(2)}
                </span>
              </div>
              {depositFee > 0 && (
                <div className="flex justify-between text-[13.5px]">
                  <span className="text-[#8E8E93]">Bottle Deposit</span>
                  <span className="font-bold text-[#FF9500] tabular-nums">
                    GH₵ {depositFee.toFixed(2)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[13.5px]">
                <span className="text-[#8E8E93]">Delivery Fee</span>
                <span
                  className={`font-bold tabular-nums ${
                    deliveryFee === 0
                      ? "text-[#34C759] dark:text-[#30D158]"
                      : "text-[#1C1C1E] dark:text-white"
                  }`}
                >
                  {deliveryFee === 0 ? "Free" : `GH₵ ${deliveryFee.toFixed(2)}`}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[13.5px]">
                  <span className="text-[#34C759]">Free Refill Credit</span>
                  <span className="font-bold text-[#34C759] tabular-nums">
                    -GH₵ {discountAmount.toFixed(2)}
                  </span>
                </div>
              )}

              <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
                <span className="text-[16px] font-extrabold text-[#1C1C1E] dark:text-white">
                  Total
                </span>
                <span className="text-[22px] font-extrabold text-[#007AFF] dark:text-[#0A84FF] tabular-nums">
                  GH₵ {totalAmount.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                disabled={isSubmitting || totalItemsCount === 0}
                onClick={handlePlaceOrder}
                className="w-full py-3.5 px-6 rounded-full text-[15px] font-bold text-white bg-[#007AFF] dark:bg-[#0A84FF] hover:opacity-90 disabled:opacity-50 transition cursor-pointer mt-2"
              >
                {isSubmitting ? submittingStatus : "Place Order"}
              </button>
            </div>
          </div>
        </div>

        {/* Add Address Modal */}
        <Modal
          isOpen={isAddAddressModalOpen}
          onClose={() => setIsAddAddressModalOpen(false)}
          title="Add Delivery Address"
        >
          <form onSubmit={handleSaveNewAddress} className="space-y-4">
            {newAddressError && (
              <div className="p-3 rounded-2xl bg-[#FF3B30]/12 text-[#FF3B30] text-[13px] font-semibold">
                {newAddressError}
              </div>
            )}

            <div className="flex gap-2">
              {(["HOME", "OFFICE", "OTHER"] as AddressCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNewAddressCategory(cat)}
                  className={`flex-1 py-2 rounded-full text-[12.5px] font-bold transition cursor-pointer ${
                    newAddressCategory === cat
                      ? "bg-[#007AFF] text-white"
                      : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#636366] dark:text-[#AEAEB2]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleDetectGPS}
              disabled={isDetectingLocation}
              className="w-full py-2.5 px-4 rounded-full bg-[#007AFF]/12 text-[#007AFF] dark:text-[#0A84FF] text-[13px] font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <LocateFixed className="size-4" />
              {isDetectingLocation ? "Finding Location..." : "Use Current GPS"}
            </button>

            {locationDetectedText && (
              <p className="text-[12px] text-[#34C759] font-semibold text-center">
                {locationDetectedText}
              </p>
            )}

            <div>
              <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                Street / Landmark
              </label>
              <input
                type="text"
                required
                value={newAreaName}
                onChange={(e) => setNewAreaName(e.target.value)}
                placeholder="e.g. House 14, near main junction"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
                Digital Address (Optional)
              </label>
              <input
                type="text"
                value={newDigitalAddress}
                onChange={(e) => setNewDigitalAddress(e.target.value)}
                placeholder="Digital address or GPS code"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSavingAddress}
              className="w-full py-3 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white text-[14px] font-bold cursor-pointer disabled:opacity-50"
            >
              {isSavingAddress ? "Saving..." : "Save Address"}
            </button>
          </form>
        </Modal>
      </motion.div>
    </AppLayout>
  );
}

export default function CustomerOrderPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F2F2F7] dark:bg-[#000000]" />}>
      <OrderWaterInner />
    </Suspense>
  );
}
