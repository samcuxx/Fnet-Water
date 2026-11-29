"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Cpu, AlertTriangle, CheckCircle2, Droplets, X } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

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

type DispenserFilter = "ALL" | "ONLINE" | "AVAILABLE" | "SERVICE";

export default function AdminDispensersPage() {
  const [dispensers, setDispensers] = useState<DispenserUnit[]>([]);
  const [faults, setFaults] = useState<DispenserFault[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<DispenserFilter>("ALL");
  const [editingUnit, setEditingUnit] = useState<DispenserUnit | null>(null);
  const [nextStatus, setNextStatus] = useState("AVAILABLE");
  const [saving, setSaving] = useState(false);

  const loadDispensers = useCallback(async () => {
    try {
      const [invRes, iotRes, faultsRes] = await Promise.all([
        fetch("/api/inventory/dispensers", { cache: "no-store" }),
        fetch("/api/manager/dispensers/iot", { cache: "no-store" }),
        fetch("/api/manager/dispensers/faults", { cache: "no-store" }),
      ]);
      const [invJson, iotJson, faultsJson] = await Promise.all([
        invRes.json().catch(() => ({})),
        iotRes.json().catch(() => ({})),
        faultsRes.json().catch(() => ({})),
      ]);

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

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="Dispensers"
          subtitle="Fleet health & tank telemetry"
          backHref="/admin"
        />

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
                <div key={fault.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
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

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-pulse">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0" />
                    <div className="space-y-2">
                      <div className="h-4 w-28 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                      <div className="h-3 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    </div>
                  </div>
                  <div className="h-6 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center">
            <CheckCircle2 className="w-8 h-8 text-[#34C759] mx-auto mb-2" />
            <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
              No dispensers in this view
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map((unit) => {
              const isFaulty = unit.status === "FAULTY" || unit.status === "MAINTENANCE";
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
                          {unit.serialNumber || unit.modelName || unit.model || `Unit ${unit.id.slice(-6)}`}
                        </p>
                        <p className="text-[12px] text-[#8E8E93] truncate">
                          {unit.customerName || unit.deliveryAddressText || unit.location || "Depot Ready"}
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
                          style={{ width: `${Math.min(100, Math.max(0, level))}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {editingUnit && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4">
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
