"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import {
  ShoppingBag,
  Users,
  Wallet,
  BarChart3,
  Bell,
  Lock,
  LogOut,
  ChevronRight,
  Pencil,
  Sun,
  Moon,
  X,
  SlidersHorizontal,
} from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Modal from "@/components/ui/Modal";
import ProfileAvatarUpload from "@/components/ui/ProfileAvatarUpload";

interface AdminProfileProps {
  profile: {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar?: string;
  } | null;
  loading: boolean;
  onRefresh: () => Promise<void>;
}

export default function AdminProfileView({
  profile,
  loading,
  onRefresh,
}: AdminProfileProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [name, setName] = useState(profile?.name || "");
  const [email, setEmail] = useState(profile?.email || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setEmail(profile.email || "");
      setPhone(profile.phone || "");
    }
  }, [profile]);

  const isDark = mounted && resolvedTheme === "dark";
  const displayName = profile?.name || "Admin";
  const initial = displayName.charAt(0).toUpperCase();

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "details", name, email, phone }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Could not update profile.");
      } else {
        setIsEditOpen(false);
        setSuccess("Profile updated.");
        await onRefresh();
      }
    } catch {
      setError("Network error occurred.");
    } finally {
      setSaving(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "password",
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Could not update password.");
      } else {
        setIsPasswordOpen(false);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setSuccess("Password changed.");
      }
    } catch {
      setError("Network error occurred.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <AdminPageHeader
        title="Profile"
        subtitle="Account & preferences"
        backHref="/admin"
      />

      {success && (
        <div className="rounded-2xl bg-[#34C759]/12 text-[#34C759] px-4 py-3 text-[13px] font-medium flex items-center justify-between">
          <span>{success}</span>
          <button onClick={() => setSuccess(null)} className="p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-5 animate-pulse">
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1">
              <div className="w-14 h-14 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-36 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-3 w-48 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                <div className="h-4 w-24 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0" />
          </div>
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div key={idx} className="px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-5 h-5 rounded-md bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                  <div className="h-3.5 w-32 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
                </div>
                <div className="w-4 h-4 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <ProfileAvatarUpload
                avatar={profile?.avatar}
                initial={initial}
                onUploaded={onRefresh}
              />
              <div className="min-w-0">
                <h2 className="text-[18px] font-bold text-[#1C1C1E] dark:text-white truncate">
                  {displayName}
                </h2>
                <p className="text-[13px] text-[#8E8E93] truncate">
                  {profile?.email || "admin@fnetwater.com"}
                </p>
                <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-[#0A84FF]/12 text-[#0A84FF] text-[11px] font-semibold">
                  Administrator
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setIsEditOpen(true);
              }}
              className="w-10 h-10 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#1C1C1E] dark:text-white shrink-0"
              aria-label="Edit profile"
            >
              <Pencil className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
            {[
              { label: "Orders", href: "/admin/orders", icon: ShoppingBag, color: "text-[#0A84FF]" },
              { label: "Staff & Roles", href: "/admin/users", icon: Users, color: "text-[#30B0C7]" },
              { label: "Transactions", href: "/admin/finance/transactions", icon: Wallet, color: "text-[#34C759]" },
              { label: "Reports", href: "/admin/reports", icon: BarChart3, color: "text-[#AF52DE]" },
              { label: "Rules & Rewards", href: "/admin/settings", icon: SlidersHorizontal, color: "text-[#0A84FF]" },
              { label: "Alerts", href: "/notifications", icon: Bell, color: "text-[#FF9500]" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-5 py-4 flex items-center justify-between hover:bg-[#F2F2F7]/50 dark:hover:bg-[#2C2C2E]/40 transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <Icon className={`w-5 h-5 ${item.color}`} />
                    <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white">
                      {item.label}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#C7C7CC] dark:text-[#48484A]" />
                </Link>
              );
            })}
          </div>
        </>
      )}

      <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] divide-y divide-[#F2F2F7] dark:divide-[#2C2C2E] overflow-hidden">
        <button
          type="button"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          className="w-full px-5 py-4 flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-3.5">
            {isDark ? (
              <Sun className="w-5 h-5 text-[#FF9500]" />
            ) : (
              <Moon className="w-5 h-5 text-[#0A84FF]" />
            )}
            <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white">
              Appearance
            </span>
          </div>
          <span className="text-[13px] font-medium text-[#8E8E93]">
            {isDark ? "Dark" : "Light"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setError(null);
            setIsPasswordOpen(true);
          }}
          className="w-full px-5 py-4 flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-3.5">
            <Lock className="w-5 h-5 text-[#8E8E93]" />
            <span className="text-[15px] font-medium text-[#1C1C1E] dark:text-white">
              Change Password
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-[#C7C7CC] dark:text-[#48484A]" />
        </button>

        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/signin" })}
          className="w-full px-5 py-4 flex items-center gap-3.5 text-left text-[#FF3B30]"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-[15px] font-semibold">Sign Out</span>
        </button>
      </div>

      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        className="max-w-md p-6 rounded-3xl bg-white dark:bg-[#1C1C1E]"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <h3 className="text-[18px] font-bold text-[#1C1C1E] dark:text-white">
            Edit Profile
          </h3>
          {error && <p className="text-[13px] text-[#FF3B30] font-medium">{error}</p>}
          <div className="space-y-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              required
              className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
              className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone"
              className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsEditOpen(false)}
              className="flex-1 h-11 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 h-11 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isPasswordOpen}
        onClose={() => setIsPasswordOpen(false)}
        className="max-w-md p-6 rounded-3xl bg-white dark:bg-[#1C1C1E]"
      >
        <form onSubmit={handleSavePassword} className="space-y-4">
          <h3 className="text-[18px] font-bold text-[#1C1C1E] dark:text-white">
            Change Password
          </h3>
          {error && <p className="text-[13px] text-[#FF3B30] font-medium">{error}</p>}
          <div className="space-y-3">
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current Password"
              required
              className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New Password"
              required
              className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm New Password"
              required
              className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsPasswordOpen(false)}
              className="flex-1 h-11 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] font-semibold text-[#1C1C1E] dark:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 h-11 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold disabled:opacity-50"
            >
              {saving ? "Updating..." : "Update"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
