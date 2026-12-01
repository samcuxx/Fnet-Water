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
  ChevronRight,
  ShoppingBag,
  ArrowLeft,
  Check,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import PaymentReceiptPrinter from "@/components/ui/PaymentReceiptPrinter";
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

type OrderView = "store" | "cart" | "checkout";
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
  if (
    prod.image &&
    (prod.image.startsWith("/") ||
      prod.image.startsWith("http://") ||
      prod.image.startsWith("https://"))
  ) {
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

  const [view, setView] = useState<OrderView>("store");
  const [products, setProducts] = useState<StoredProduct[]>([]);
  const [addresses, setAddresses] = useState<StoredAddress[]>([]);
  const [profile, setProfile] = useState<StoredCustomerProfile | null>(null);
  const [deliveryRules, setDeliveryRules] = useState({
    standardDeliveryFeeGHS: 10.0,
    freeDeliveryMinBottles: 5,
  });
  const [loading, setLoading] = useState(true);
  const [inspectProduct, setInspectProduct] = useState<StoredProduct | null>(null);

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
      setView("cart");
    } else if (orderType === "refill") {
      setProductFilter("REFILL");
      setCart({ prod_001: 2 });
      setHasEmptyBottleExchange(true);
      setView("cart");
    }
  }, [orderType]);

  const loadData = useCallback(async () => {
    try {
      const [prodRes, addrRes, profRes, settingsRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/customer/addresses"),
        fetch("/api/customer/profile"),
        fetch("/api/admin/settings", { cache: "no-store" }),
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

      const settingsData = await settingsRes.json().catch(() => null);
      if (settingsData?.success && settingsData.settings) {
        setDeliveryRules({
          standardDeliveryFeeGHS: Number(settingsData.settings.standardDeliveryFeeGHS ?? 10),
          freeDeliveryMinBottles: Number(settingsData.settings.freeDeliveryMinBottles ?? 5),
        });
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

  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, qty]) => qty > 0)
        .map(([productId, qty]) => ({
          productId,
          qty,
          product: products.find((p) => p.id === productId),
        }))
        .filter((item): item is { productId: string; qty: number; product: StoredProduct } =>
          Boolean(item.product)
        ),
    [cart, products]
  );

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
    refillBottlesCount + nonRefillBottlesCount >= deliveryRules.freeDeliveryMinBottles ||
    totalItemsCount === 0
      ? 0.0
      : deliveryRules.standardDeliveryFeeGHS;

  const canRedeemFree =
    (profile?.freeBottleBalance ?? 0) > 0 && refillBottlesCount > 0;
  const discountAmount = redeemFreeBottle && canRedeemFree ? 25.0 : 0.0;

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
      if (!isNaN(scheduledDate.getTime()) && scheduledDate.getTime() < Date.now() - 60_000) {
        setErrorMessage("Please choose a delivery date and time in the future.");
        setIsSubmitting(false);
        return;
      }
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
        <div className="max-w-lg mx-auto py-8 px-4">
          <PaymentReceiptPrinter
            isProcessing={false}
            title="Order Placed!"
            subtitle="Assigned for dispatch shortly"
            receiptTitle="ORDER RECEIPT"
            amountLabel={`GH₵ ${Number(confirmedOrder.totalAmount ?? 0).toFixed(2)}`}
            referenceLabel={`#${confirmedOrder.orderNumber}`}
            rows={[
              {
                label: "Order #",
                value: `#${confirmedOrder.orderNumber}`,
                highlight: true,
              },
              {
                label: "Payment",
                value:
                  confirmedOrder.paymentMethod === "CASH_ON_DELIVERY"
                    ? "Cash on Delivery"
                    : "Confirmed",
              },
              ...(confirmedOrder.deliverySlot
                ? [{ label: "Delivery", value: confirmedOrder.deliverySlot }]
                : []),
            ]}
            badgeText={
              confirmedOrder.paymentMethod === "CASH_ON_DELIVERY"
                ? "CASH ON DELIVERY"
                : "ORDER CONFIRMED"
            }
            actions={
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href="/customer/orders"
                  className="flex-1 py-3 px-5 rounded-full text-[14px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white text-center hover:opacity-90 transition"
                >
                  Track Order
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    setCart({});
                    setView("store");
                  }}
                  className="flex-1 py-3 px-5 rounded-full text-[14px] font-bold bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white hover:opacity-90 transition cursor-pointer"
                >
                  Order Again
                </button>
              </div>
            }
          />
        </div>
      </AppLayout>
    );
  }

  const headerTitle =
    view === "store"
      ? "Order Water"
      : view === "cart"
      ? "Your Cart"
      : "Checkout";

  const headerSubtitle =
    view === "store"
      ? "Pick your bottles, delivery time & pay"
      : view === "cart"
      ? `${totalItemsCount} ${totalItemsCount === 1 ? "item" : "items"} selected`
      : "Delivery address, time & payment";

  return (
    <AppLayout role="CUSTOMER">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`space-y-5 ${view === "store" && totalItemsCount > 0 ? "pb-24" : "pb-8"}`}
      >
        <CustomerPageHeader
          title={headerTitle}
          subtitle={headerSubtitle}
          backHref={view === "store" ? "/customer" : undefined}
          rightElement={
            view !== "store" ? (
              <button
                type="button"
                onClick={() => setView(view === "checkout" ? "cart" : "store")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/85 dark:bg-[#1C1C1E]/85 text-[13px] font-semibold text-[#1C1C1E] dark:text-white shadow-[0_2px_10px_rgba(0,0,0,0.04)] dark:shadow-none cursor-pointer"
              >
                <ArrowLeft className="size-4" />
                {view === "checkout" ? "Cart" : "Store"}
              </button>
            ) : undefined
          }
        />

        {errorMessage && (
          <div className="p-4 rounded-2xl bg-[#FF3B30]/10 text-[#FF3B30] text-[13px] font-semibold">
            {errorMessage}
          </div>
        )}

        {/* STEP 1: STORE VIEW (Matches Mobile App Store Flow) */}
        {view === "store" && (
          <>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {(
                [
                  { id: "ALL", label: "All Products" },
                  { id: "REFILL", label: "19L Refills" },
                  { id: "BULK", label: "Packs & Bulk" },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setProductFilter(pill.id)}
                  className={`px-4 py-2 rounded-full text-[13px] font-bold transition whitespace-nowrap cursor-pointer ${
                    productFilter === pill.id
                      ? "bg-[#007AFF] dark:bg-[#0A84FF] text-white"
                      : "bg-white dark:bg-[#1C1C1E] text-[#636366] dark:text-[#AEAEB2]"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-3 sm:p-4 space-y-2.5 sm:space-y-3 animate-pulse"
                  >
                    <div className="h-28 sm:h-44 w-full rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-24 sm:w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                      <div className="h-3 w-14 sm:w-16 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <div className="h-4 w-14 sm:w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                      <div className="h-8 w-16 sm:h-9 sm:w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {filteredProducts.map((prod) => {
                  const qty = cart[prod.id] || 0;
                  const active = qty > 0;
                  return (
                    <div
                      key={prod.id}
                      onClick={() => setInspectProduct(prod)}
                      className={`rounded-3xl p-3 sm:p-4 flex flex-col justify-between gap-2.5 sm:gap-3 transition cursor-pointer ${
                        active
                          ? "bg-[#007AFF]/[0.06] dark:bg-[#0A84FF]/[0.12] ring-2 ring-[#007AFF] dark:ring-[#0A84FF]"
                          : "bg-white dark:bg-[#1C1C1E] shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none"
                      }`}
                    >
                      <div className="relative h-28 sm:h-44 w-full rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
                        <Image
                          src={getProductImage(prod)}
                          alt={prod.name}
                          fill
                          sizes="(max-width: 640px) 50vw, 33vw"
                          className="object-cover object-center"
                        />
                      </div>

                      <div className="space-y-2">
                        <div>
                          <p className="text-[13.5px] sm:text-[16px] font-bold text-[#1C1C1E] dark:text-white leading-snug line-clamp-2">
                            {prod.name}
                          </p>
                          <p className="text-[11.5px] sm:text-[12.5px] font-medium text-[#8E8E93] mt-0.5">
                            per {prod.unit || "bottle"}
                          </p>
                        </div>

                        <div
                          className="flex items-center justify-between gap-1.5 pt-0.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="text-[15px] sm:text-[18px] font-extrabold text-[#007AFF] dark:text-[#0A84FF] tabular-nums">
                            GH₵ {prod.price.toFixed(0)}
                          </span>

                          {active ? (
                            <div className="inline-flex items-center gap-1.5 sm:gap-3 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white">
                              <button
                                type="button"
                                onClick={() => handleQuantityChange(prod.id, -1)}
                                aria-label="Decrease quantity"
                                className="size-5 sm:size-6 rounded-full flex items-center justify-center hover:bg-white/20 transition cursor-pointer"
                              >
                                <Minus className="size-3 sm:size-3.5" />
                              </button>
                              <span className="text-[12.5px] sm:text-[14px] font-extrabold tabular-nums min-w-[12px] sm:min-w-[16px] text-center">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleQuantityChange(prod.id, 1)}
                                aria-label="Increase quantity"
                                className="size-5 sm:size-6 rounded-full flex items-center justify-center hover:bg-white/20 transition cursor-pointer"
                              >
                                <Plus className="size-3 sm:size-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(prod.id, 1)}
                              aria-label={`Add ${prod.name}`}
                              className="size-8 sm:size-9 rounded-full bg-[#007AFF]/12 dark:bg-[#0A84FF]/20 text-[#007AFF] dark:text-[#0A84FF] flex items-center justify-center hover:scale-105 transition cursor-pointer"
                            >
                              <Plus className="size-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Floating Bottom Cart Bar (Matches Mobile App) */}
            {totalItemsCount > 0 && (
              <div className="fixed bottom-24 xl:bottom-6 inset-x-4 xl:left-64 z-40 flex justify-center pointer-events-none">
                <button
                  type="button"
                  onClick={() => setView("cart")}
                  className="pointer-events-auto w-full max-w-md px-5 py-3.5 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white shadow-[0_12px_30px_rgba(0,122,255,0.35)] flex items-center justify-between gap-4 hover:opacity-95 active:scale-[0.99] transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded-full bg-white/20 flex items-center justify-center">
                      <ShoppingBag className="size-4" />
                    </div>
                    <div className="text-left">
                      <p className="text-[13px] font-bold leading-tight">
                        {totalItemsCount} {totalItemsCount === 1 ? "item" : "items"}
                      </p>
                      <p className="text-[12px] text-white/85 font-semibold tabular-nums">
                        GH₵ {totalAmount.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[14px] font-bold">
                    View Cart
                    <ChevronRight className="size-4" />
                  </span>
                </button>
              </div>
            )}
          </>
        )}

        {/* STEP 2: CART VIEW (Matches Mobile App Cart Step) */}
        {view === "cart" && (
          <div className="max-w-2xl mx-auto space-y-4">
            {cartItems.length === 0 ? (
              <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-8 text-center space-y-4">
                <ShoppingBag className="size-10 text-[#8E8E93] mx-auto" />
                <p className="text-[16px] font-bold text-[#1C1C1E] dark:text-white">
                  Your cart is empty
                </p>
                <button
                  type="button"
                  onClick={() => setView("store")}
                  className="px-6 py-2.5 rounded-full bg-[#007AFF] text-white text-[14px] font-bold cursor-pointer"
                >
                  Browse Water Products
                </button>
              </div>
            ) : (
              <>
                <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl divide-y divide-black/[0.05] dark:divide-white/[0.06] overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
                  {cartItems.map(({ product, qty }) => (
                    <div
                      key={product.id}
                      className="p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="relative size-14 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden shrink-0">
                          <Image
                            src={getProductImage(product)}
                            alt={product.name}
                            fill
                            sizes="56px"
                            className="object-cover object-center"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white truncate">
                            {product.name}
                          </p>
                          <p className="text-[12.5px] font-medium text-[#8E8E93]">
                            GH₵ {product.price.toFixed(2)} each
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="inline-flex items-center gap-2 px-2 py-1 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(product.id, -1)}
                            className="size-6 rounded-full flex items-center justify-center text-[#1C1C1E] dark:text-white cursor-pointer"
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <span className="text-[13px] font-bold tabular-nums min-w-[16px] text-center">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(product.id, 1)}
                            className="size-6 rounded-full flex items-center justify-center text-[#1C1C1E] dark:text-white cursor-pointer"
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>
                        <span className="text-[14px] font-bold tabular-nums min-w-[66px] text-right">
                          GH₵ {(product.price * qty).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {(refillBottlesCount > 0 || canRedeemFree) && (
                  <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 space-y-3 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
                    {refillBottlesCount > 0 && (
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white">
                            Empty Bottle Exchange
                          </p>
                          <p className="text-[12px] text-[#8E8E93]">
                            Return empties to waive GH₵ 80/bottle deposit
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setHasEmptyBottleExchange((v) => !v)}
                          aria-label="Toggle bottle exchange"
                          className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                            hasEmptyBottleExchange
                              ? "bg-[#34C759]"
                              : "bg-[#E5E5EA] dark:bg-[#3A3A3C]"
                          }`}
                        >
                          <div
                            className={`size-6 rounded-full bg-white shadow transition-transform ${
                              hasEmptyBottleExchange ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>
                    )}

                    {canRedeemFree && (
                      <div className="flex items-center justify-between gap-4 pt-3 border-t border-black/[0.05] dark:border-white/[0.06]">
                        <div className="flex items-center gap-2.5">
                          <Gift className="size-5 text-[#FF9500]" />
                          <div>
                            <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white">
                              Redeem Free Refill (-GH₵ 25)
                            </p>
                            <p className="text-[12px] text-[#8E8E93]">
                              {profile?.freeBottleBalance} credit available
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setRedeemFreeBottle((v) => !v)}
                          aria-label="Toggle free refill"
                          className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                            redeemFreeBottle
                              ? "bg-[#FF9500]"
                              : "bg-[#E5E5EA] dark:bg-[#3A3A3C]"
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

                <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 space-y-2.5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
                  <div className="flex justify-between text-[13.5px] text-[#8E8E93]">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#1C1C1E] dark:text-white tabular-nums">
                      GH₵ {subtotal.toFixed(2)}
                    </span>
                  </div>
                  {depositFee > 0 && (
                    <div className="flex justify-between text-[13.5px] text-[#8E8E93]">
                      <span>Bottle Deposit</span>
                      <span className="font-semibold text-[#1C1C1E] dark:text-white tabular-nums">
                        GH₵ {depositFee.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[13.5px] text-[#8E8E93]">
                    <span>Delivery Fee</span>
                    <span className="font-semibold text-[#34C759] tabular-nums">
                      {deliveryFee === 0 ? "Free" : `GH₵ ${deliveryFee.toFixed(2)}`}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[13.5px] text-[#34C759]">
                      <span>Reward Discount</span>
                      <span className="font-bold tabular-nums">
                        -GH₵ {discountAmount.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-3 border-t border-black/[0.05] dark:border-white/[0.06] text-[16px] font-extrabold">
                    <span>Total</span>
                    <span className="text-[#007AFF] dark:text-[#0A84FF] tabular-nums">
                      GH₵ {totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setView("checkout")}
                  className="w-full h-12 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white text-[15px] font-bold flex items-center justify-center gap-2 shadow-[0_6px_20px_rgba(0,122,255,0.28)] cursor-pointer"
                >
                  Proceed to Checkout
                  <ChevronRight className="size-4" />
                </button>
              </>
            )}
          </div>
        )}

        {/* STEP 3: CHECKOUT VIEW (Matches Mobile App Checkout Step) */}
        {view === "checkout" && (
          <div className="max-w-2xl mx-auto space-y-4">
            {/* Delivery Address */}
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 space-y-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-bold text-[#1C1C1E] dark:text-white flex items-center gap-2">
                  <MapPin className="size-4 text-[#007AFF]" />
                  Delivery Address
                </h2>
                <button
                  type="button"
                  onClick={() => setIsAddAddressModalOpen(true)}
                  className="text-[13px] font-bold text-[#007AFF] dark:text-[#0A84FF] cursor-pointer"
                >
                  + Add New
                </button>
              </div>

              {addresses.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setIsAddAddressModalOpen(true)}
                  className="w-full p-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[13.5px] font-semibold text-[#007AFF]"
                >
                  + Add your delivery address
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
                        className={`w-full text-left p-3.5 rounded-2xl transition flex items-center justify-between gap-3 cursor-pointer ${
                          selected
                            ? "bg-[#007AFF]/12 dark:bg-[#0A84FF]/20"
                            : "bg-[#F2F2F7] dark:bg-[#2C2C2E]"
                        }`}
                      >
                        <div className="min-w-0">
                          <p
                            className={`text-[14px] font-bold truncate ${
                              selected
                                ? "text-[#007AFF] dark:text-[#0A84FF]"
                                : "text-[#1C1C1E] dark:text-white"
                            }`}
                          >
                            {addr.areaName}
                          </p>
                          <p className="text-[12px] text-[#8E8E93] truncate">
                            {addr.digitalAddress}
                          </p>
                        </div>
                        <span
                          className={`size-6 rounded-full flex items-center justify-center shrink-0 transition-all ${
                            selected
                              ? "bg-[#007AFF] dark:bg-[#0A84FF] text-white"
                              : "border-2 border-[#C7C7CC] dark:border-[#48484A]"
                          }`}
                        >
                          {selected && <Check className="size-3.5 stroke-[2.5]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Delivery Date & Time */}
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 space-y-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
              <h2 className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                Delivery Schedule
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] font-semibold text-[#8E8E93] flex items-center gap-1.5 mb-1.5">
                    <Calendar className="size-3.5" />
                    Date
                  </label>
                  <input
                    type="date"
                    min={toIsoDate(new Date())}
                    value={selectedDateIso}
                    onChange={(e) => setSelectedDateIso(e.target.value)}
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-semibold text-[#8E8E93] flex items-center gap-1.5 mb-1.5">
                    <Clock className="size-3.5" />
                    Time ({mapTimeToDeliverySlot(selectedTime24)})
                  </label>
                  <input
                    type="time"
                    value={selectedTime24}
                    onChange={(e) => setSelectedTime24(e.target.value)}
                    className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>
              </div>
              <input
                type="text"
                value={deliveryInstructions}
                onChange={(e) => setDeliveryInstructions(e.target.value)}
                placeholder="Optional gate code or delivery note..."
                className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none"
              />
            </div>

            {/* Payment Method */}
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 space-y-3 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
              <h2 className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
                Payment Method
              </h2>
              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    { id: "MOBILE_MONEY", label: "MoMo", icon: Smartphone },
                    { id: "CARD", label: "Card", icon: CreditCard },
                    { id: "CASH_ON_DELIVERY", label: "Cash", icon: Banknote },
                  ] as const
                ).map((pm) => {
                  const Icon = pm.icon;
                  const active = paymentMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`p-3 rounded-2xl flex flex-col items-center gap-1.5 text-[13px] font-bold transition cursor-pointer ${
                        active
                          ? "bg-[#007AFF] text-white"
                          : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white"
                      }`}
                    >
                      <Icon className="size-4" />
                      {pm.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handlePlaceOrder}
              className="w-full h-12 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white text-[15px] font-bold shadow-[0_6px_20px_rgba(0,122,255,0.28)] disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting
                ? submittingStatus || "Processing..."
                : paymentMethod === "CASH_ON_DELIVERY" || totalAmount === 0
                ? `Place Order · GH₵ ${totalAmount.toFixed(2)}`
                : `Pay GH₵ ${totalAmount.toFixed(2)}`}
            </button>
          </div>
        )}

        {/* Product Detail Modal */}
        <Modal
          isOpen={Boolean(inspectProduct)}
          onClose={() => setInspectProduct(null)}
          title={inspectProduct?.name || "Product Details"}
        >
          {inspectProduct && (
            <div className="space-y-4">
              <div className="relative h-52 w-full rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
                <Image
                  src={getProductImage(inspectProduct)}
                  alt={inspectProduct.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 480px"
                  className="object-cover object-center"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[20px] font-extrabold text-[#007AFF] dark:text-[#0A84FF]">
                  GH₵ {inspectProduct.price.toFixed(2)}
                </span>
                <span className="text-[12.5px] font-semibold text-[#8E8E93]">
                  per {inspectProduct.unit || "bottle"}
                </span>
              </div>
              <p className="text-[13.5px] text-[#636366] dark:text-[#AEAEB2] leading-relaxed">
                {inspectProduct.description ||
                  "Pure triple-filtered mineral water delivered straight to your doorstep."}
              </p>
              <button
                type="button"
                onClick={() => {
                  handleQuantityChange(inspectProduct.id, 1);
                  setInspectProduct(null);
                }}
                className="w-full h-11 rounded-full bg-[#007AFF] text-white text-[14px] font-bold cursor-pointer"
              >
                Add to Cart
              </button>
            </div>
          )}
        </Modal>

        {/* Add Address Modal */}
        <Modal
          isOpen={isAddAddressModalOpen}
          onClose={() => setIsAddAddressModalOpen(false)}
          title="Add Delivery Address"
        >
          <form onSubmit={handleSaveNewAddress} className="space-y-3.5">
            {newAddressError && (
              <p className="text-[13px] font-medium text-[#FF3B30]">
                {newAddressError}
              </p>
            )}
            <button
              type="button"
              onClick={handleDetectGPS}
              disabled={isDetectingLocation}
              className="w-full h-10 rounded-full bg-[#007AFF]/12 text-[#007AFF] text-[13px] font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <LocateFixed className="size-4" />
              {isDetectingLocation ? "Detecting GPS..." : "Use Current Location"}
            </button>
            {locationDetectedText && (
              <p className="text-[12px] text-[#34C759] font-medium text-center">
                {locationDetectedText}
              </p>
            )}
            <div className="grid grid-cols-3 gap-2">
              {(["HOME", "OFFICE", "OTHER"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNewAddressCategory(cat)}
                  className={`h-9 rounded-full text-[12px] font-bold ${
                    newAddressCategory === cat
                      ? "bg-[#007AFF] text-white"
                      : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#8E8E93]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              value={newAreaName}
              onChange={(e) => setNewAreaName(e.target.value)}
              placeholder="House / Street / Area Name"
              className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] focus:outline-none"
            />
            <input
              type="text"
              required
              value={newDigitalAddress}
              onChange={(e) => setNewDigitalAddress(e.target.value)}
              placeholder="GhanaPost GPS (e.g. GA-492-1029)"
              className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] focus:outline-none"
            />
            <input
              type="text"
              value={newDeliveryInstructions}
              onChange={(e) => setNewDeliveryInstructions(e.target.value)}
              placeholder="Landmark or gate instructions (optional)"
              className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSavingAddress}
              className="w-full h-11 rounded-full bg-[#007AFF] text-white text-[14px] font-bold disabled:opacity-50"
            >
              {isSavingAddress ? "Saving..." : "Save Address"}
            </button>
          </form>
        </Modal>
      </motion.div>
    </AppLayout>
  );
}

export default function OrderWaterPage() {
  return (
    <Suspense
      fallback={
        <AppLayout role="CUSTOMER">
          <div className="space-y-5 animate-pulse">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="h-8 w-40 rounded-full bg-white dark:bg-[#1C1C1E]" />
                <div className="h-3.5 w-56 rounded-full bg-white dark:bg-[#1C1C1E]" />
              </div>
              <div className="flex gap-2">
                <div className="size-10 rounded-full bg-white dark:bg-[#1C1C1E]" />
                <div className="size-10 rounded-full bg-white dark:bg-[#1C1C1E]" />
              </div>
            </div>
            <div className="flex gap-2">
              <div className="h-9 w-28 rounded-full bg-white dark:bg-[#1C1C1E]" />
              <div className="h-9 w-24 rounded-full bg-white dark:bg-[#1C1C1E]" />
              <div className="h-9 w-28 rounded-full bg-white dark:bg-[#1C1C1E]" />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-3 sm:p-4 space-y-2.5 sm:space-y-3"
                >
                  <div className="h-28 sm:h-44 w-full rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-24 sm:w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="h-3 w-14 sm:w-16 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <div className="h-4 w-14 sm:w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="h-8 w-16 sm:h-9 sm:w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </AppLayout>
      }
    >
      <OrderWaterInner />
    </Suspense>
  );
}
