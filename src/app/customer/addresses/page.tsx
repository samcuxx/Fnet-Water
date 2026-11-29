"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Plus,
  Search,
  LocateFixed,
  Pencil,
  Trash2,
  Star,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import CustomerPageHeader from "@/components/customer/CustomerPageHeader";
import Modal from "@/components/ui/Modal";
import type { StoredAddress, AddressCategory } from "@/lib/customer-store";

export default function CustomerAddressesPage() {
  const [addresses, setAddresses] = useState<StoredAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeAddress, setActiveAddress] = useState<StoredAddress | null>(null);

  const [formData, setFormData] = useState<{
    category: AddressCategory;
    areaName: string;
    digitalAddress: string;
    deliveryInstructions: string;
    isDefault: boolean;
    gpsLatitude?: number;
    gpsLongitude?: number;
  }>({
    category: "HOME",
    areaName: "",
    digitalAddress: "",
    deliveryInstructions: "",
    isDefault: false,
  });

  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationDetectedText, setLocationDetectedText] = useState<string | null>(
    null
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDetectCurrentLocation = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setFormError(
        "Location is not supported by your browser. Please type your address."
      );
      return;
    }

    setIsDetectingLocation(true);
    setFormError(null);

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
          // keep coordinate fallback
        }

        setFormData((prev) => ({
          ...prev,
          digitalAddress: generatedCode,
          areaName: prev.areaName ? prev.areaName : detectedArea,
          gpsLatitude: latitude,
          gpsLongitude: longitude,
        }));

        setLocationDetectedText(
          `Captured: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
        );
        setIsDetectingLocation(false);
      },
      () => {
        setFormError(
          "Could not get location. Allow location access or type your address."
        );
        setIsDetectingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 9000 }
    );
  };

  const loadAddresses = useCallback(async () => {
    try {
      const res = await fetch("/api/customer/addresses");
      const data = await res.json();
      if (data.success && data.addresses) {
        setAddresses(data.addresses);
      }
    } catch (err) {
      console.error("Failed to load addresses:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  const filteredAddresses = useMemo(() => {
    const q = search.toLowerCase().trim();
    return addresses.filter((addr) => {
      const matchesSearch =
        !q ||
        addr.areaName.toLowerCase().includes(q) ||
        addr.digitalAddress.toLowerCase().includes(q);
      const matchesCat =
        categoryFilter === "ALL" || addr.category === categoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [addresses, search, categoryFilter]);

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/customer/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormError(data.message || "Failed to save address.");
        setIsSubmitting(false);
        return;
      }

      if (data.address.isDefault) {
        setAddresses((prev) => [
          data.address,
          ...prev.map((a) => ({ ...a, isDefault: false })),
        ]);
      } else {
        setAddresses((prev) => [...prev, data.address]);
      }

      setIsAddModalOpen(false);
      setFormData({
        category: "HOME",
        areaName: "",
        digitalAddress: "",
        deliveryInstructions: "",
        isDefault: false,
      });
      setLocationDetectedText(null);
      setFeedback({ type: "success", text: "Address saved." });
    } catch {
      setFormError("Network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAddress) return;
    setFormError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/customer/addresses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "edit",
          addressId: activeAddress.id,
          ...formData,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormError(data.message || "Failed to update address.");
        setIsSubmitting(false);
        return;
      }
      await loadAddresses();
      setIsEditModalOpen(false);
      setFeedback({ type: "success", text: "Address updated." });
    } catch {
      setFormError("Network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSetDefault = async (addressId: string) => {
    try {
      const res = await fetch("/api/customer/addresses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "setDefault", addressId }),
      });
      if (res.ok) {
        setAddresses((prev) =>
          prev.map((a) => ({ ...a, isDefault: a.id === addressId }))
        );
        setFeedback({ type: "success", text: "Default address updated." });
      }
    } catch {
      // ignore
    }
  };

  const handleDelete = async (addressId: string) => {
    try {
      const res = await fetch(
        `/api/customer/addresses?id=${encodeURIComponent(addressId)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setAddresses((prev) => prev.filter((a) => a.id !== addressId));
        setFeedback({ type: "success", text: "Address removed." });
      }
    } catch {
      // ignore
    }
  };

  return (
    <AppLayout role="CUSTOMER">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-5"
      >
        <CustomerPageHeader
          title="Saved Addresses"
          subtitle="Manage your home & office delivery spots"
          backHref="/customer"
          rightElement={
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setLocationDetectedText(null);
                setIsAddModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white hover:opacity-90 transition cursor-pointer"
            >
              <Plus className="size-4" />
              Add
            </button>
          }
        />

        {feedback && (
          <div
            className={`px-4 py-3 rounded-2xl text-[13.5px] font-semibold ${
              feedback.type === "success"
                ? "bg-[#34C759]/12 text-[#248A3D] dark:text-[#30D158]"
                : "bg-[#FF3B30]/12 text-[#FF3B30]"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="size-4 text-[#8E8E93] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search saved addresses"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 pl-10 pr-4 rounded-full bg-white dark:bg-[#1C1C1E] text-[14px] text-[#1C1C1E] dark:text-white placeholder-[#8E8E93] focus:outline-none shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:shadow-none"
            />
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-full bg-white dark:bg-[#1C1C1E] shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:shadow-none">
            {["ALL", "HOME", "OFFICE", "OTHER"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition cursor-pointer ${
                  categoryFilter === cat
                    ? "bg-[#007AFF] dark:bg-[#0A84FF] text-white"
                    : "text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white"
                }`}
              >
                {cat === "ALL" ? "All" : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Addresses List */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-36 rounded-3xl bg-white dark:bg-[#1C1C1E] animate-pulse"
              />
            ))}
          </div>
        ) : filteredAddresses.length === 0 ? (
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-10 text-center shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none">
            <MapPin className="size-9 text-[#007AFF] dark:text-[#0A84FF] mx-auto mb-3" />
            <p className="text-[16px] font-bold text-[#1C1C1E] dark:text-white">
              No saved addresses
            </p>
            <p className="text-[13px] text-[#8E8E93] mt-1 mb-4">
              Add your home or office address for faster checkout.
            </p>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="px-5 py-2.5 rounded-full text-[13.5px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white cursor-pointer"
            >
              Add Address
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAddresses.map((addr) => (
              <div
                key={addr.id}
                className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="size-10 rounded-full bg-[#007AFF]/12 dark:bg-[#0A84FF]/15 flex items-center justify-center shrink-0">
                      <MapPin className="size-5 text-[#007AFF] dark:text-[#0A84FF]" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[12px] font-bold uppercase tracking-wider text-[#007AFF] dark:text-[#0A84FF]">
                          {addr.category}
                        </span>
                        {addr.isDefault && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-[16px] font-bold text-[#1C1C1E] dark:text-white mt-0.5 truncate">
                        {addr.areaName}
                      </p>
                      {addr.digitalAddress && (
                        <p className="text-[12.5px] text-[#8E8E93]">
                          {addr.digitalAddress}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-black/[0.05] dark:border-white/[0.06]">
                  {!addr.isDefault ? (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(addr.id)}
                      className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#007AFF] dark:text-[#0A84FF] cursor-pointer"
                    >
                      <Star className="size-3.5" />
                      Set Default
                    </button>
                  ) : (
                    <span className="text-[12px] font-semibold text-[#8E8E93]">
                      Primary address
                    </span>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveAddress(addr);
                        setFormData({
                          category: addr.category,
                          areaName: addr.areaName,
                          digitalAddress: addr.digitalAddress,
                          deliveryInstructions: addr.deliveryInstructions || "",
                          isDefault: addr.isDefault,
                        });
                        setFormError(null);
                        setIsEditModalOpen(true);
                      }}
                      className="size-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#1C1C1E] dark:text-white cursor-pointer"
                      aria-label="Edit address"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(addr.id)}
                      className="size-8 rounded-full bg-[#FF3B30]/12 flex items-center justify-center text-[#FF3B30] cursor-pointer"
                      aria-label="Delete address"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add / Edit Address Modal */}
        <Modal
          isOpen={isAddModalOpen || isEditModalOpen}
          onClose={() => {
            setIsAddModalOpen(false);
            setIsEditModalOpen(false);
          }}
          title={isEditModalOpen ? "Edit Address" : "Add Address"}
        >
          <form
            onSubmit={isEditModalOpen ? handleSaveEdit : handleCreateAddress}
            className="space-y-4"
          >
            {formError && (
              <div className="p-3 rounded-2xl bg-[#FF3B30]/12 text-[#FF3B30] text-[13px] font-semibold">
                {formError}
              </div>
            )}

            <div className="flex gap-2">
              {(["HOME", "OFFICE", "OTHER"] as AddressCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, category: cat }))}
                  className={`flex-1 py-2 rounded-full text-[12.5px] font-bold cursor-pointer ${
                    formData.category === cat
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
              onClick={handleDetectCurrentLocation}
              disabled={isDetectingLocation}
              className="w-full py-2.5 rounded-full bg-[#007AFF]/12 text-[#007AFF] dark:text-[#0A84FF] text-[13px] font-bold flex items-center justify-center gap-2 cursor-pointer"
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
                value={formData.areaName}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, areaName: e.target.value }))
                }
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
                value={formData.digitalAddress}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, digitalAddress: e.target.value }))
                }
                placeholder="Digital address or GPS code"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white text-[14px] font-bold cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Save Address"}
            </button>
          </form>
        </Modal>
      </motion.div>
    </AppLayout>
  );
}
