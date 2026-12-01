"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Search, Users, Plus, X, ShieldCheck, Pencil, Trash2 } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import DataPagination, { usePagination } from "@/components/ui/DataPagination";
import type { RoleType, StatusType } from "@/types/next-auth";

interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: RoleType;
  status: StatusType;
}

type RoleFilter = "ALL" | "MANAGER" | "DRIVER" | "AGENT" | "ADMIN";

export default function AdminUsersPage() {
  const pathname = usePathname();
  const initialRole: RoleFilter = pathname.endsWith("/drivers")
    ? "DRIVER"
    : pathname.endsWith("/agents")
    ? "AGENT"
    : "ALL";

  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>(initialRole);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<StaffMember | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RoleType>("DRIVER");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadStaff = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (json?.success && Array.isArray(json.users)) {
        setStaff(json.users);
      }
    } catch {
      // keep existing
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const filtered = useMemo(() => {
    return staff.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      const q = search.trim().toLowerCase();
      if (q) {
        const hay = `${u.name} ${u.email} ${u.phone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [staff, search, roleFilter]);

  const openCreate = () => {
    setEditingUser(null);
    setName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setRole(roleFilter !== "ALL" ? roleFilter : "DRIVER");
    setModalOpen(true);
  };

  const openEdit = (user: StaffMember) => {
    setEditingUser(user);
    setName(user.name);
    setEmail(user.email);
    setPhone(user.phone);
    setPassword("");
    setRole(user.role);
    setModalOpen(true);
  };

  const handleToggleStatus = async (user: StaffMember) => {
    const nextStatus: StatusType = user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, action: "status", status: nextStatus }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        await loadStaff();
      } else {
        setFeedback({ type: "err", text: json.message || "Could not update status." });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error updating status." });
    }
  };

  const handleDelete = async (user: StaffMember) => {
    try {
      const res = await fetch(`/api/admin/users?userId=${encodeURIComponent(user.id)}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setFeedback({ type: "ok", text: `${user.name} removed.` });
        await loadStaff();
      } else {
        setFeedback({ type: "err", text: json.message || "Could not delete staff member." });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error deleting staff member." });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      if (editingUser) {
        const res = await fetch("/api/admin/users", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: editingUser.id,
            action: "edit",
            name,
            email,
            phone,
            role,
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) {
          setFeedback({ type: "err", text: json.message || "Failed to update staff member." });
        } else {
          if (password.trim().length >= 6) {
            await fetch("/api/admin/users", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userId: editingUser.id,
                action: "password",
                password: password.trim(),
              }),
            });
          }
          setFeedback({ type: "ok", text: "Staff member updated." });
          setModalOpen(false);
          await loadStaff();
        }
      } else {
        const res = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, phone, password, role }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) {
          setFeedback({ type: "err", text: json.message || "Failed to create staff member." });
        } else {
          setFeedback({ type: "ok", text: json.message || "Staff member added." });
          setModalOpen(false);
          await loadStaff();
        }
      }
    } catch {
      setFeedback({ type: "err", text: "Network error saving staff member." });
    } finally {
      setSaving(false);
    }
  };

  const staffPagination = usePagination(filtered, 20);

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-5 pb-8">
        <AdminPageHeader
          title="Staff & Roles"
          subtitle="Managers, drivers, agents & admins"
          backHref="/admin"
          rightElement={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A84FF] text-white text-[13px] font-semibold active:scale-95 transition-transform cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Staff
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

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8E8E93] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone..."
              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white dark:bg-[#1C1C1E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(["ALL", "MANAGER", "DRIVER", "AGENT", "ADMIN"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors ${
                  roleFilter === r
                    ? "bg-[#0A84FF] text-white"
                    : "bg-white dark:bg-[#1C1C1E] text-[#8E8E93]"
                }`}
              >
                {r === "ALL" ? "All" : r.charAt(0) + r.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] animate-pulse">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="space-y-2">
                    <div className="h-4 w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                    <div className="h-3 w-44 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  </div>
                </div>
                <div className="h-7 w-20 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center">
            <Users className="w-8 h-8 text-[#8E8E93] mx-auto mb-2" />
            <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
              No matching staff members
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
              {staffPagination.paginatedItems.map((user) => {
              const active = user.status === "ACTIVE";
              return (
                <div
                  key={user.id}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-full bg-[#0A84FF]/12 text-[#0A84FF] font-bold text-[15px] flex items-center justify-center shrink-0">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white break-words">
                          {user.name}
                        </p>
                        <span className="px-2 py-0.5 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[11px] font-semibold text-[#8E8E93]">
                          {user.role}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-[#8E8E93] break-all mt-0.5">
                        {user.phone} · {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(user)}
                      className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition-colors ${
                        active
                          ? "bg-[#34C759]/12 text-[#34C759]"
                          : "bg-[#FF3B30]/12 text-[#FF3B30]"
                      }`}
                    >
                      {active ? "Active" : "Inactive"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(user)}
                      aria-label={`Edit ${user.name}`}
                      className="w-8 h-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#1C1C1E] dark:text-white"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    {user.id !== "usr_admin_001" && (
                      <button
                        type="button"
                        onClick={() => handleDelete(user)}
                        aria-label={`Delete ${user.name}`}
                        className="w-8 h-8 rounded-full bg-[#FF3B30]/12 flex items-center justify-center text-[#FF3B30]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            </div>
            <DataPagination
              page={staffPagination.page}
              totalPages={staffPagination.totalPages}
              totalItems={staffPagination.totalItems}
              startItem={staffPagination.startItem}
              endItem={staffPagination.endItem}
              pageSize={staffPagination.pageSize}
              onPageChange={staffPagination.setPage}
              onPageSizeChange={staffPagination.setPageSize}
              itemLabel="staff"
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
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#0A84FF]" />
                  <h3 className="text-[18px] font-bold text-[#1C1C1E] dark:text-white">
                    {editingUser ? "Edit Staff Member" : "Add Staff Member"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#8E8E93]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as RoleType)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                >
                  <option value="DRIVER">Driver</option>
                  <option value="AGENT">Agent</option>
                  <option value="MANAGER">Manager</option>
                  <option value="ADMIN">Admin</option>
                </select>
                <input
                  type="password"
                  required={!editingUser}
                  minLength={editingUser ? 0 : 6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    editingUser
                      ? "New Password (optional, min 6 chars)"
                      : "Initial Password (min 6 chars)"
                  }
                  className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 h-11 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 h-11 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingUser ? "Save Changes" : "Create"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
