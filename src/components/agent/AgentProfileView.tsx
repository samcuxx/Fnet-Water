"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import {
  Users,
  Package,
  QrCode,
  Bell,
  Lock,
  LogOut,
  ChevronRight,
  Pencil,
  Copy,
  Check,
  Sun,
  Moon,
} from "lucide-react";
import AgentPageHeader from "@/components/agent/AgentPageHeader";
import { ShareCodeModal } from "@/components/agent/AgentModals";
import Modal from "@/components/ui/Modal";
import ProfileAvatarUpload from "@/components/ui/ProfileAvatarUpload";
import type { AgentStats } from "@/lib/referral-store";

interface AgentProfileProps {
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

export default function AgentProfileView({
  profile,
  loading,
  onRefresh,
}: AgentProfileProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [stats, setStats] = useState<AgentStats | null>(null);
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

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
    fetch("/api/agent/stats")
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.stats) setStats(d.stats);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setEmail(profile.email || "");
      setPhone(profile.phone || "");
    }
  }, [profile]);

  const isDark = mounted && resolvedTheme === "dark";
  const displayName = profile?.name || "Agent";
  const initial = displayName.charAt(0).toUpperCase();
  const agentCode = stats?.agentCode || "AGT-001";
  const earnings = stats?.totalCommissionGHS ?? 0;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(stats?.referralLink || agentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
    <div className="space-y-6">
      <AgentPageHeader title="Profile" backHref="/agent" />

      {success && (
        <div className="bg-[#34C759]/12 text-[#248A3D] dark:text-[#30D158] px-4 py-3 rounded-2xl text-[13.5px] font-semibold">
          {success}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          <div className="h-24 rounded-3xl bg-white dark:bg-[#1C1C1E] animate-pulse" />
          <div className="h-44 rounded-3xl bg-white dark:bg-[#1C1C1E] animate-pulse" />
        </div>
      ) : (
        <>
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <ProfileAvatarUpload
                avatar={profile?.avatar}
                initial={initial}
                onUploaded={onRefresh}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-[18px] font-extrabold text-[#1C1C1E] dark:text-white truncate">
                    {displayName}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#007AFF]/12 text-[#007AFF] dark:text-[#0A84FF]">
                    Agent
                  </span>
                </div>
                <p className="text-[13px] text-[#8E8E93] truncate">
                  {profile?.email || profile?.phone}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setIsEditOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-bold bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#007AFF] dark:text-[#0A84FF] cursor-pointer shrink-0"
            >
              <Pencil className="size-3.5" />
              Edit
            </button>
          </div>

          {/* Earnings & Invite Card */}
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white">
                  Earnings
                </p>
                <p className="text-[12px] text-[#8E8E93]">
                  GH₵ 5.00 per refill bottle
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#007AFF]/12 text-[#007AFF] dark:text-[#0A84FF] text-[12px] font-bold cursor-pointer"
              >
                {copied ? (
                  <Check className="size-3.5 text-[#34C759]" />
                ) : (
                  <Copy className="size-3.5" />
                )}
                {copied ? "Copied" : agentCode}
              </button>
            </div>

            <div className="pt-3 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#8E8E93]">
                  Total Earned
                </p>
                <p className="text-[22px] font-extrabold text-[#1C1C1E] dark:text-white tabular-nums">
                  GH₵ {earnings.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-bold bg-[#007AFF] dark:bg-[#0A84FF] text-white cursor-pointer"
              >
                Share Code
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="px-2 text-[12px] font-bold uppercase tracking-wider text-[#8E8E93]">
              Shortcuts
            </p>
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl divide-y divide-black/[0.05] dark:divide-white/[0.06] shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none overflow-hidden">
              <Link
                href="/agent/customers"
                className="flex items-center justify-between px-5 py-3.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition"
              >
                <div className="flex items-center gap-3.5">
                  <div className="size-8 rounded-xl bg-[#007AFF]/12 flex items-center justify-center">
                    <Users className="size-4 text-[#007AFF]" />
                  </div>
                  <span className="text-[14.5px] font-semibold text-[#1C1C1E] dark:text-white">
                    Customers
                  </span>
                </div>
                <ChevronRight className="size-4 text-[#8E8E93]" />
              </Link>

              <Link
                href="/agent/orders"
                className="flex items-center justify-between px-5 py-3.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition"
              >
                <div className="flex items-center gap-3.5">
                  <div className="size-8 rounded-xl bg-[#30B0C7]/12 flex items-center justify-center">
                    <Package className="size-4 text-[#30B0C7]" />
                  </div>
                  <span className="text-[14.5px] font-semibold text-[#1C1C1E] dark:text-white">
                    Send Refill
                  </span>
                </div>
                <ChevronRight className="size-4 text-[#8E8E93]" />
              </Link>

              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="size-8 rounded-xl bg-[#AF52DE]/12 flex items-center justify-center">
                    <QrCode className="size-4 text-[#AF52DE]" />
                  </div>
                  <span className="text-[14.5px] font-semibold text-[#1C1C1E] dark:text-white">
                    Invite Code
                  </span>
                </div>
                <ChevronRight className="size-4 text-[#8E8E93]" />
              </button>

              <Link
                href="/notifications"
                className="flex items-center justify-between px-5 py-3.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition"
              >
                <div className="flex items-center gap-3.5">
                  <div className="size-8 rounded-xl bg-[#FF9500]/12 flex items-center justify-center">
                    <Bell className="size-4 text-[#FF9500]" />
                  </div>
                  <span className="text-[14.5px] font-semibold text-[#1C1C1E] dark:text-white">
                    Alerts
                  </span>
                </div>
                <ChevronRight className="size-4 text-[#8E8E93]" />
              </Link>
            </div>
          </div>

          <div className="space-y-2">
            <p className="px-2 text-[12px] font-bold uppercase tracking-wider text-[#8E8E93]">
              Settings &amp; Account
            </p>
            <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl divide-y divide-black/[0.05] dark:divide-white/[0.06] shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5">
                <div className="flex items-center gap-3.5">
                  <div className="size-8 rounded-xl bg-[#AF52DE]/12 flex items-center justify-center">
                    {isDark ? (
                      <Moon className="size-4 text-[#BF5AF2]" />
                    ) : (
                      <Sun className="size-4 text-[#FF9500]" />
                    )}
                  </div>
                  <span className="text-[14.5px] font-semibold text-[#1C1C1E] dark:text-white">
                    Theme
                  </span>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                  <button
                    type="button"
                    onClick={() => setTheme("light")}
                    className={`px-3 py-1 rounded-full text-[12px] font-bold cursor-pointer ${
                      !isDark
                        ? "bg-white text-[#1C1C1E] shadow-sm"
                        : "text-[#8E8E93]"
                    }`}
                  >
                    Light
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme("dark")}
                    className={`px-3 py-1 rounded-full text-[12px] font-bold cursor-pointer ${
                      isDark
                        ? "bg-[#1C1C1E] text-white shadow-sm"
                        : "text-[#8E8E93]"
                    }`}
                  >
                    Dark
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setIsPasswordOpen(true);
                }}
                className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="size-8 rounded-xl bg-black/[0.06] dark:bg-white/[0.08] flex items-center justify-center">
                    <Lock className="size-4 text-[#1C1C1E] dark:text-white" />
                  </div>
                  <span className="text-[14.5px] font-semibold text-[#1C1C1E] dark:text-white">
                    Change Password
                  </span>
                </div>
                <ChevronRight className="size-4 text-[#8E8E93]" />
              </button>

              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="w-full flex items-center gap-3.5 px-5 py-3.5 hover:bg-[#FF3B30]/5 transition cursor-pointer"
              >
                <div className="size-8 rounded-xl bg-[#FF3B30]/12 flex items-center justify-center">
                  <LogOut className="size-4 text-[#FF3B30]" />
                </div>
                <span className="text-[14.5px] font-bold text-[#FF3B30]">
                  Sign Out
                </span>
              </button>
            </div>
          </div>
        </>
      )}

      <ShareCodeModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        agentCode={agentCode}
        referralLink={stats?.referralLink || ""}
      />

      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Profile"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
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
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
              Phone
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white text-[14px] font-bold cursor-pointer disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </Modal>

      <Modal
        isOpen={isPasswordOpen}
        onClose={() => setIsPasswordOpen(false)}
        title="Change Password"
      >
        <form onSubmit={handleSavePassword} className="space-y-4">
          {error && (
            <div className="p-3 rounded-2xl bg-[#FF3B30]/12 text-[#FF3B30] text-[13px] font-semibold">
              {error}
            </div>
          )}
          <div>
            <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
              New Password
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-[#8E8E93] uppercase mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white text-[14px] font-bold cursor-pointer disabled:opacity-50"
          >
            {saving ? "Updating..." : "Update Password"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
