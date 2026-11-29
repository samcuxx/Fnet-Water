"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Cpu,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ImageUpload from "@/components/ui/ImageUpload";
import type { DispenserCatalogModel } from "@/lib/dispenser-store";

interface DispenserUnit {
  id: string;
  serialNumber?: string;
  model?: string;
  modelName?: string;
  status?: string;
  customerName?: string;
  location?: string;
  deliveryAddressText?: string;
  waterLevelPct?: number;
  waterLevelPercent?: number;
  isOnline?: boolean;
}

interface DispenserFault {
  id: string;
  dispenserId?: string;
  serialNumber?: string;
  description?: string;
  status?: string;
}

type SectionTab = "CATALOG" | "FLEET";
type DispenserFilter = "ALL" | "ONLINE" | "AVAILABLE" | "SERVICE";

export default function AdminDispensersPage() {
  const [section, setSection] = useState<SectionTab>("CATALOG");
  const [catalog, setCatalog] = useState<DispenserCatalogModel[]>([]);
  const [dispensers, setDispensers] = useState<DispenserUnit[]>([]);
  const [faults, setFaults] = useState<DispenserFault[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<DispenserFilter>("ALL");

  // Physical unit status modal
  const [editingUnit, setEditingUnit] = useState<DispenserUnit | null>(null);
  const [nextStatus, setNextStatus] = useState("AVAILABLE");

  // Catalog model Create/Edit modal
  const [catalogModalOpen, setCatalogModalOpen] = useState(false);
  const [editingModel, setEditingModel] = useState<DispenserCatalogModel | null>(null);
  const [form, setForm] = useState({
    name: "",
    tagline: "",
    totalCost: "1800",
    initialDeposit: "300",
    installmentsCount: "10",
    monthlyDue: "150",
    image: "",
    featuresText: "Hot & cold water taps\nSmart IoT level sensor\nChild safety lock",
    coolingCapacity: "2.5 L/hr (4°C - 10°C)",
    heatingCapacity: "5.0 L/hr (85°C - 95°C)",
    tankType: "Food-grade SUS304 stainless steel",
    dimensions: "310 x 360 x 1040 mm",
  });

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadDispensers = useCallback(async () => {
    try {
      const [catRes, invRes, iotRes, faultsRes] = await Promise.all([
        fetch("/api/dispensers/catalog", { cache: "no-store" }),
        fetch("/api/inventory/dispensers", { cache: "no-store" }),
        fetch("/api/manager/dispensers/iot", { cache: "no-store" }),
        fetch("/api/manager/dispensers/faults", { cache: "no-store" }),
      ]);
      const [catJson, invJson, iotJson, faultsJson] = await Promise.all([
        catRes.json().catch(() => ({})),
        invRes.json().catch(() => ({})),
        iotRes.json().catch(() => ({})),
        faultsRes.json().catch(() => ({})),
      ]);

      if (catJson?.success && Array.isArray(catJson.data)) {
        setCatalog(catJson.data);
      }

      const iotList: DispenserUnit[] = Array.isArray(iotJson?.data) ? iotJson.data : [];
      const invList: DispenserUnit[] = Array.isArray(invJson?.data) ? invJson.data : [];
      setDispensers(iotList.length > 0 ? iotList : invList);

      if (faultsJson?.success && Array.isArray(faultsJson.data)) {
        setFaults(faultsJson.data);
      }
    } catch {
      // keep existing
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDispensers();
  }, [loadDispensers]);

  const stats = useMemo(() => {
    const total = dispensers.length;
    const online = dispensers.filter(
      (d) =>
        d.isOnline ||
        d.status === "ONLINE" ||
        d.status === "INSTALLED_ON_PLAN" ||
        d.status === "INSTALLED_OWNED"
    ).length;
    const service = dispensers.filter(
      (d) => d.status === "FAULTY" || d.status === "MAINTENANCE"
    ).length;
    const healthyPct = total > 0 ? Math.round(((total - service) / total) * 100) : 100;
    return { total, online, service, healthyPct };
  }, [dispensers]);

  const filtered = useMemo(() => {
    return dispensers.filter((d) => {
      if (filter === "ONLINE") {
        return (
          d.isOnline ||
          d.status === "ONLINE" ||
          d.status === "INSTALLED_ON_PLAN" ||
          d.status === "INSTALLED_OWNED"
        );
      }
      if (filter === "AVAILABLE") return d.status === "AVAILABLE";
      if (filter === "SERVICE") {
        return d.status === "FAULTY" || d.status === "MAINTENANCE";
      }
      return true;
    });
  }, [dispensers, filter]);

  const openCreateModel = () => {
    setEditingModel(null);
    setForm({
      name: "",
      tagline: "",
      totalCost: "1800",
      initialDeposit: "300",
      installmentsCount: "10",
      monthlyDue: "150",
      image: "",
      featuresText: "Hot & cold water taps\nSmart IoT level sensor\nChild safety lock",
      coolingCapacity: "2.5 L/hr (4°C - 10°C)",
      heatingCapacity: "5.0 L/hr (85°C - 95°C)",
      tankType: "Food-grade SUS304 stainless steel",
      dimensions: "310 x 360 x 1040 mm",
    });
    setCatalogModalOpen(true);
  };

  const openEditModel = (m: DispenserCatalogModel) => {
    setEditingModel(m);
    setForm({
      name: m.name,
      tagline: m.tagline,
      totalCost: String(m.totalCost),
      initialDeposit: String(m.initialDeposit),
      installmentsCount: String(m.installmentsCount),
      monthlyDue: String(m.monthlyDue),
      image: m.image || "",
      featuresText: (m.features || []).join("\n"),
      coolingCapacity: m.specs?.coolingCapacity || "",
      heatingCapacity: m.specs?.heatingCapacity || "",
      tankType: m.specs?.tankType || "",
      dimensions: m.specs?.dimensions || "",
    });
    setCatalogModalOpen(true);
  };

  const handleSaveModel = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const features = form.featuresText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const res = await fetch("/api/dispensers/catalog", {
        method: editingModel ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingModel ? { id: editingModel.id } : {}),
          name: form.name,
          tagline: form.tagline,
          totalCost: Number(form.totalCost),
          initialDeposit: Number(form.initialDeposit),
          installmentsCount: Number(form.installmentsCount),
          monthlyDue: Number(form.monthlyDue),
          image: form.image,
          features,
          specs: {
            coolingCapacity: form.coolingCapacity,
            heatingCapacity: form.heatingCapacity,
            tankType: form.tankType,
            dimensions: form.dimensions,
          },
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setFeedback({ type: "err", text: json.message || "Could not save dispenser model." });
      } else {
        setFeedback({
          type: "ok",
          text: editingModel
            ? "Dispenser model updated for Web & Mobile."
            : "Dispenser model published to Web & Mobile.",
        });
        setCatalogModalOpen(false);
        await loadDispensers();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error saving dispenser model." });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteModel = async (m: DispenserCatalogModel) => {
    try {
      const res = await fetch(
        `/api/dispensers/catalog?id=${encodeURIComponent(m.id)}`,
        { method: "DELETE" }
      );
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setFeedback({ type: "ok", text: `"${m.name}" removed from catalog.` });
        await loadDispensers();
      } else {
        setFeedback({ type: "err", text: json.message || "Could not delete model." });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error deleting model." });
    }
  };

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="Dispensers"
          subtitle="Rent-to-own catalog & IoT fleet"
          backHref="/admin"
          rightElement={
            <button
              type="button"
              onClick={openCreateModel}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A84FF] text-white text-[13px] font-semibold active:scale-95 transition-transform cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Model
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
            <button onClick={() => setFeedback(null)} className="p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Section Segmented Control */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-white dark:bg-[#1C1C1E] max-w-md">
          <button
            type="button"
            onClick={() => setSection("CATALOG")}
            className={`h-9 rounded-full text-[13px] font-bold transition cursor-pointer ${
              section === "CATALOG"
                ? "bg-[#0A84FF] text-white"
                : "text-[#8E8E93]"
            }`}
          >
            Rent-to-Own Catalog ({catalog.length})
          </button>
          <button
            type="button"
            onClick={() => setSection("FLEET")}
            className={`h-9 rounded-full text-[13px] font-bold transition cursor-pointer ${
              section === "FLEET"
                ? "bg-[#34C759] text-white"
                : "text-[#8E8E93]"
            }`}
          >
            Fleet &amp; IoT ({dispensers.length})
          </button>
        </div>

        {/* SECTION 1: RENT-TO-OWN CATALOG (Cloud-Synced to Web & Mobile Customer Views) */}
        {section === "CATALOG" && (
          <>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-pulse">
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-2 flex-1">
                          <div className="h-4 w-40 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                          <div className="h-3 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                        </div>
                        <div className="h-6 w-14 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0" />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="h-14 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                        <div className="h-14 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                        <div className="h-14 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-[#F2F2F7] dark:border-[#2C2C2E]">
                      <div className="flex-1 h-9 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                      <div className="h-9 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : catalog.length === 0 ? (
              <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center space-y-3">
                <Cpu className="w-8 h-8 text-[#0A84FF] mx-auto" />
                <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
                  No dispenser models published
                </p>
                <button
                  type="button"
                  onClick={openCreateModel}
                  className="px-4 py-2 rounded-full bg-[#0A84FF] text-white text-[13px] font-semibold"
                >
                  + Add Dispenser Model
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {catalog.map((model) => (
                  <div
                    key={model.id}
                    className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="size-14 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center overflow-hidden shrink-0">
                            {model.image ? (
                              <img
                                src={model.image}
                                alt={model.name}
                                className="w-full h-full object-cover object-center"
                              />
                            ) : (
                              <Cpu className="w-6 h-6 text-[#0A84FF]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-[16px] font-bold text-[#1C1C1E] dark:text-white">
                              {model.name}
                            </h3>
                            <p className="text-[12.5px] text-[#8E8E93] mt-0.5 line-clamp-2">
                              {model.tagline}
                            </p>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#0A84FF]/12 text-[#0A84FF] text-[11px] font-bold shrink-0">
                          {model.installmentsCount} mo
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-2.5">
                          <span className="text-[10.5px] text-[#8E8E93] block">
                            Total
                          </span>
                          <span className="text-[13.5px] font-bold text-[#1C1C1E] dark:text-white tabular-nums">
                            GH₵ {model.totalCost}
                          </span>
                        </div>
                        <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-2.5">
                          <span className="text-[10.5px] text-[#8E8E93] block">
                            Deposit
                          </span>
                          <span className="text-[13.5px] font-bold text-[#34C759] tabular-nums">
                            GH₵ {model.initialDeposit}
                          </span>
                        </div>
                        <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-2.5">
                          <span className="text-[10.5px] text-[#8E8E93] block">
                            Monthly
                          </span>
                          <span className="text-[13.5px] font-bold text-[#0A84FF] tabular-nums">
                            GH₵ {model.monthlyDue}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-[#F2F2F7] dark:border-[#2C2C2E]">
                      <button
                        type="button"
                        onClick={() => openEditModel(model)}
                        className="flex-1 h-9 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[12.5px] font-semibold text-[#1C1C1E] dark:text-white flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteModel(model)}
                        className="h-9 px-3.5 rounded-full bg-[#FF3B30]/12 text-[#FF3B30] text-[12.5px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* SECTION 2: PHYSICAL FLEET & IoT */}
        {section === "FLEET" && (
          <>
            {loading ? (
              <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 h-[116px] animate-pulse flex flex-col justify-between">
                <div className="h-3.5 w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-3 w-48 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            ) : (
              <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                    Fleet Health
                  </span>
                  <span className="text-[15px] font-bold text-[#34C759] tabular-nums">
                    {stats.healthyPct}% Healthy
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.healthyPct}%` }}
                    transition={{ duration: 0.6 }}
                    className="h-full bg-[#34C759] rounded-full"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#8E8E93]">
                  <span>{stats.total} Total Units</span>
                  <span>{stats.online} Active / Installed</span>
                  <span>{stats.service} Needs Service</span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(
                [
                  { id: "ALL", label: "All Units" },
                  { id: "ONLINE", label: "Active" },
                  { id: "AVAILABLE", label: "Available" },
                  { id: "SERVICE", label: "Needs Service" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setFilter(item.id)}
                  className={`px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors ${
                    filter === item.id
                      ? "bg-[#34C759] text-white"
                      : "bg-white dark:bg-[#1C1C1E] text-[#8E8E93]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {!loading && faults.length > 0 && (
              <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#FF9500]">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-[12px] font-semibold uppercase tracking-[0.06em]">
                    Open Service Alerts ({faults.length})
                  </span>
                </div>
                <div className="divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E]">
                  {faults.slice(0, 3).map((fault) => (
                    <div
                      key={fault.id}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                          {fault.serialNumber || fault.dispenserId || "Dispenser Unit"}
                        </p>
                        <p className="text-[12px] text-[#8E8E93] truncate">
                          {fault.description || "Maintenance requested"}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#FF9500]/12 text-[#FF9500] text-[11px] font-semibold shrink-0">
                        {fault.status || "OPEN"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center">
                <CheckCircle2 className="w-8 h-8 text-[#34C759] mx-auto mb-2" />
                <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
                  No dispensers in this view
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filtered.map((unit) => {
                  const isFaulty =
                    unit.status === "FAULTY" || unit.status === "MAINTENANCE";
                  const level = unit.waterLevelPercent ?? unit.waterLevelPct;
                  return (
                    <div
                      key={unit.id}
                      className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                              isFaulty
                                ? "bg-[#FF9500]/12 text-[#FF9500]"
                                : "bg-[#34C759]/12 text-[#34C759]"
                            }`}
                          >
                            <Cpu className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white truncate">
                              {unit.serialNumber ||
                                unit.modelName ||
                                unit.model ||
                                `Unit ${unit.id.slice(-6)}`}
                            </p>
                            <p className="text-[12px] text-[#8E8E93] truncate">
                              {unit.customerName ||
                                unit.deliveryAddressText ||
                                unit.location ||
                                "Depot Ready"}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingUnit(unit);
                            setNextStatus(unit.status || "AVAILABLE");
                          }}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer hover:opacity-85 transition ${
                            isFaulty
                              ? "bg-[#FF9500]/12 text-[#FF9500]"
                              : "bg-[#34C759]/12 text-[#34C759]"
                          }`}
                        >
                          {(unit.status || "ACTIVE").replaceAll("_", " ")}
                        </button>
                      </div>

                      {typeof level === "number" && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[12px] text-[#8E8E93]">
                            <span className="flex items-center gap-1">
                              <Droplets className="w-3.5 h-3.5 text-[#0A84FF]" />
                              Tank Level
                            </span>
                            <span className="font-semibold text-[#1C1C1E] dark:text-white tabular-nums">
                              {level}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
                            <div
                              className="h-full bg-[#0A84FF] rounded-full"
                              style={{
                                width: `${Math.min(100, Math.max(0, level))}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Create / Edit Dispenser Catalog Model Modal */}
        {catalogModalOpen && (
          <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-4">
            <form
              onSubmit={handleSaveModel}
              className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-4 max-h-[88dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[18px] font-bold text-[#1C1C1E] dark:text-white">
                  {editingModel ? "Edit Dispenser Model" : "Add Dispenser Model"}
                </h3>
                <button
                  type="button"
                  onClick={() => setCatalogModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#8E8E93]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <ImageUpload
                  value={form.image}
                  onChange={(url) => setForm({ ...form, image: url })}
                  folder="dispensers"
                  label="Dispenser Photo"
                />
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Model Name (e.g. Aquamaster Pro Hot/Cold)"
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  placeholder="Short tagline for customers"
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                />

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11.5px] font-semibold text-[#8E8E93] block mb-1 px-1">
                      Total Cost (GH₵)
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={form.totalCost}
                      onChange={(e) =>
                        setForm({ ...form, totalCost: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11.5px] font-semibold text-[#8E8E93] block mb-1 px-1">
                      Initial Deposit (GH₵)
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={form.initialDeposit}
                      onChange={(e) =>
                        setForm({ ...form, initialDeposit: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11.5px] font-semibold text-[#8E8E93] block mb-1 px-1">
                      Months (Installments)
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={form.installmentsCount}
                      onChange={(e) =>
                        setForm({ ...form, installmentsCount: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11.5px] font-semibold text-[#8E8E93] block mb-1 px-1">
                      Monthly Payment (GH₵)
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={form.monthlyDue}
                      onChange={(e) =>
                        setForm({ ...form, monthlyDue: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11.5px] font-semibold text-[#8E8E93] block mb-1 px-1">
                    Key Features (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={form.featuresText}
                    onChange={(e) =>
                      setForm({ ...form, featuresText: e.target.value })
                    }
                    className="w-full p-3.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[13.5px] focus:outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={form.coolingCapacity}
                    onChange={(e) =>
                      setForm({ ...form, coolingCapacity: e.target.value })
                    }
                    placeholder="Cooling Capacity"
                    className="w-full h-10 px-3.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[13px] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={form.heatingCapacity}
                    onChange={(e) =>
                      setForm({ ...form, heatingCapacity: e.target.value })
                    }
                    placeholder="Heating Capacity"
                    className="w-full h-10 px-3.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[13px] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCatalogModalOpen(false)}
                  className="flex-1 h-11 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 h-11 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingModel
                    ? "Save Changes"
                    : "Publish Model"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Physical Unit Status Modal */}
        {editingUnit && (
          <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[18px] font-bold text-[#1C1C1E] dark:text-white">
                    Update Dispenser Status
                  </h3>
                  <p className="text-[13px] text-[#8E8E93] mt-0.5">
                    {editingUnit.serialNumber || editingUnit.id}
                  </p>
                </div>
                <button
                  onClick={() => setEditingUnit(null)}
                  className="w-8 h-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#8E8E93]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                {[
                  "AVAILABLE",
                  "INSTALLED_ON_PLAN",
                  "INSTALLED_OWNED",
                  "MAINTENANCE",
                  "FAULTY",
                ].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setNextStatus(st)}
                    className={`w-full rounded-2xl p-3.5 text-left text-[14px] font-semibold transition ${
                      nextStatus === st
                        ? "bg-[#34C759]/12 text-[#34C759] ring-2 ring-[#34C759]"
                        : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white"
                    }`}
                  >
                    {st.replaceAll("_", " ")}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUnit(null)}
                  className="flex-1 h-11 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    setSaving(true);
                    try {
                      const res = await fetch(
                        `/api/inventory/dispensers/${encodeURIComponent(editingUnit.id)}`,
                        {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ status: nextStatus }),
                        }
                      );
                      if (res.ok) {
                        setEditingUnit(null);
                        await loadDispensers();
                      }
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="flex-1 h-11 rounded-full bg-[#34C759] text-white text-[14px] font-semibold disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Status"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
