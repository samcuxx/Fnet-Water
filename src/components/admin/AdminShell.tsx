"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import {
  Home,
  ShoppingBag,
  Truck,
  Package,
  User,
  Cpu,
  Users,
  UserCheck,
  Wallet,
  CreditCard,
  BarChart3,
  Bell,
  LogOut,
  Sun,
  Moon,
  Droplets,
  SlidersHorizontal,
  KeyRound,
} from "lucide-react";
import { LogoIcon } from "@/components/brand/Logo";
import UserAvatar from "@/components/ui/UserAvatar";

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  activeBgClass: string;
}

const ADMIN_TABS: NavItem[] = [
  {
    name: "Hub",
    href: "/admin",
    icon: Home,
    accentClass: "text-[#007AFF] dark:text-[#0A84FF]",
    activeBgClass: "bg-[#007AFF]/10 dark:bg-[#0A84FF]/15",
  },
  {
    name: "Orders",
    href: "/admin/orders",
    icon: ShoppingBag,
    accentClass: "text-[#30B0C7] dark:text-[#64D2FF]",
    activeBgClass: "bg-[#30B0C7]/12 dark:bg-[#64D2FF]/15",
  },
  {
    name: "Deliveries",
    href: "/admin/deliveries",
    icon: Truck,
    accentClass: "text-[#34C759] dark:text-[#30D158]",
    activeBgClass: "bg-[#34C759]/12 dark:bg-[#30D158]/15",
  },
  {
    name: "Stock",
    href: "/admin/inventory",
    icon: Package,
    accentClass: "text-[#FF9500] dark:text-[#FF9F0A]",
    activeBgClass: "bg-[#FF9500]/12 dark:bg-[#FF9F0A]/15",
  },
  {
    name: "Profile",
    href: "/profile",
    icon: User,
    accentClass: "text-[#AF52DE] dark:text-[#BF5AF2]",
    activeBgClass: "bg-[#AF52DE]/12 dark:bg-[#BF5AF2]/15",
  },
];

const ADMIN_SECONDARY: Array<{
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}> = [
  { name: "Staff & Roles", href: "/admin/users", icon: Users, color: "text-[#0A84FF]" },
  { name: "Customers", href: "/admin/customers", icon: UserCheck, color: "text-[#30B0C7]" },
  { name: "Dispensers", href: "/admin/dispensers", icon: Cpu, color: "text-[#34C759]" },
  { name: "Products", href: "/admin/products", icon: Droplets, color: "text-[#0A84FF]" },
  { name: "Transactions", href: "/admin/finance/transactions", icon: Wallet, color: "text-[#34C759]" },
  { name: "Installments", href: "/admin/finance/installments", icon: CreditCard, color: "text-[#FF9500]" },
  { name: "Reports", href: "/admin/reports", icon: BarChart3, color: "text-[#AF52DE]" },
  { name: "OTP Codes", href: "/admin/otp-codes", icon: KeyRound, color: "text-[#FF9500]" },
  { name: "Rules & Rewards", href: "/admin/settings", icon: SlidersHorizontal, color: "text-[#0A84FF]" },
  { name: "Alerts", href: "/notifications", icon: Bell, color: "text-[#FF3B30]" },
];

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";
  const displayName = session?.user?.name || session?.user?.email || "Admin";
  const initial = displayName.charAt(0).toUpperCase();

  const glowGradient = pathname.startsWith("/admin/deliveries")
    ? "from-[#34C759]/12 via-[#30B0C7]/[0.03] to-transparent dark:from-[#30D158]/16 dark:via-[#64D2FF]/[0.04] to-transparent"
    : pathname.startsWith("/admin/inventory") || pathname.startsWith("/admin/bottles")
    ? "from-[#FF9500]/12 via-[#30B0C7]/[0.03] to-transparent dark:from-[#FF9F0A]/16 dark:via-[#64D2FF]/[0.04] to-transparent"
    : pathname.startsWith("/admin/finance")
    ? "from-[#34C759]/12 via-[#0A84FF]/[0.03] to-transparent dark:from-[#30D158]/16 dark:via-[#0A84FF]/[0.04] to-transparent"
    : "from-[#007AFF]/12 via-[#30B0C7]/[0.04] to-transparent dark:from-[#0A84FF]/16 dark:via-[#64D2FF]/[0.05] to-transparent";

  const isRouteActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <div className="min-h-screen bg-[#F2F2F7] dark:bg-[#000000] text-[#1C1C1E] dark:text-white antialiased selection:bg-[#007AFF] selection:text-white relative">
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-0 h-[360px] bg-gradient-to-b ${glowGradient} z-0`}
      />

      {/* Desktop Apple-style Translucent Sidebar */}
      <aside className="hidden xl:flex fixed inset-y-0 left-0 w-64 z-40 flex-col bg-white/80 dark:bg-[#1C1C1E]/85 backdrop-blur-2xl border-r border-black/[0.06] dark:border-white/[0.08]">
        <div className="px-6 pt-7 pb-5">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="size-10 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center overflow-hidden shrink-0">
              <LogoIcon className="size-8 sm:size-9" variant="default" />
            </div>
            <div className="min-w-0">
              <h1 className="text-[16px] font-extrabold tracking-tight text-[#1C1C1E] dark:text-white truncate">
                F-Net Water Hub
              </h1>
              <p className="text-[11.5px] font-medium text-[#8E8E93] truncate">
                Pure Water &amp; Dispensers
              </p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3.5 py-2 space-y-5 overflow-y-auto">
          <div className="space-y-1">
            <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#8E8E93]">
              Workspace
            </p>
            {ADMIN_TABS.map((item) => {
              const active = isRouteActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-[14px] transition-all ${
                    active
                      ? `${item.activeBgClass} font-bold text-[#1C1C1E] dark:text-white`
                      : "font-medium text-[#636366] dark:text-[#AEAEB2] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                  }`}
                >
                  <Icon
                    className={`size-[19px] shrink-0 ${
                      active ? item.accentClass : "text-[#8E8E93]"
                    }`}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </div>

          <div className="space-y-1">
            <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#8E8E93]">
              Management
            </p>
            {ADMIN_SECONDARY.map((item) => {
              const active = isRouteActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2 rounded-2xl text-[13.5px] transition-all ${
                    active
                      ? "bg-[#007AFF]/10 dark:bg-[#0A84FF]/15 font-bold text-[#1C1C1E] dark:text-white"
                      : "font-medium text-[#636366] dark:text-[#AEAEB2] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                  }`}
                >
                  <Icon
                    className={`size-[17px] shrink-0 ${
                      active ? item.color : "text-[#8E8E93]"
                    }`}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-3.5 space-y-2 border-t border-black/[0.05] dark:border-white/[0.06]">
          <div className="flex items-center justify-between px-3 py-2 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]">
            <span className="text-[12.5px] font-semibold text-[#636366] dark:text-[#AEAEB2]">
              Appearance
            </span>
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label="Toggle appearance"
              className="size-8 rounded-full bg-white dark:bg-[#1C1C1E] flex items-center justify-center text-[#1C1C1E] dark:text-white shadow-sm hover:scale-105 transition cursor-pointer"
            >
              {isDark ? (
                <Sun className="size-4 text-[#FF9F0A]" />
              ) : (
                <Moon className="size-4 text-[#007AFF]" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2.5 px-2.5 py-2">
            <Link
              href="/profile"
              className="flex items-center gap-2.5 flex-1 min-w-0 group"
            >
              <UserAvatar
                initial={initial}
                className="size-9 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white font-bold text-[14px] flex items-center justify-center shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#1C1C1E] dark:text-white truncate group-hover:text-[#007AFF] dark:group-hover:text-[#0A84FF] transition">
                  {displayName}
                </p>
                <p className="text-[11px] font-medium text-[#8E8E93] truncate">
                  Administrator
                </p>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              title="Sign Out"
              aria-label="Sign Out"
              className="size-8 rounded-full flex items-center justify-center text-[#8E8E93] hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 transition cursor-pointer"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="xl:pl-64 relative z-10 min-h-screen flex flex-col">
        <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-28 xl:pb-12">
          {children}
        </main>
      </div>

      {/* Floating iOS 26 Liquid Glass Tab Bar (Mobile / Tablet) */}
      <nav
        aria-label="Admin Navigation"
        className="xl:hidden fixed bottom-3 inset-x-3 z-50 mx-auto max-w-md"
      >
        <div className="flex items-center justify-around px-2 py-1.5 rounded-[28px] bg-white/85 dark:bg-[#1C1C1E]/85 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.12] shadow-[0_10px_35px_rgba(0,0,0,0.12)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
          {ADMIN_TABS.map((item) => {
            const active = isRouteActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-2xl transition-all min-w-[58px] ${
                  active ? item.activeBgClass : ""
                }`}
              >
                <Icon
                  className={`size-[20px] ${
                    active ? item.accentClass : "text-[#8E8E93]"
                  }`}
                />
                <span
                  className={`text-[10.5px] tracking-tight ${
                    active
                      ? `font-bold ${item.accentClass}`
                      : "font-medium text-[#8E8E93]"
                  }`}
                >
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
