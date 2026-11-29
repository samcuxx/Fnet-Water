"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import {
  Home,
  Droplets,
  PackageCheck,
  Cpu,
  User,
  Bell,
  MapPin,
  Gift,
  LogOut,
  Sun,
  Moon,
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

const PRIMARY_TABS: NavItem[] = [
  {
    name: "Home",
    href: "/customer",
    icon: Home,
    accentClass: "text-[#007AFF] dark:text-[#0A84FF]",
    activeBgClass: "bg-[#007AFF]/10 dark:bg-[#0A84FF]/15",
  },
  {
    name: "Order",
    href: "/customer/order",
    icon: Droplets,
    accentClass: "text-[#30B0C7] dark:text-[#64D2FF]",
    activeBgClass: "bg-[#30B0C7]/12 dark:bg-[#64D2FF]/15",
  },
  {
    name: "Track",
    href: "/customer/orders",
    icon: PackageCheck,
    accentClass: "text-[#34C759] dark:text-[#30D158]",
    activeBgClass: "bg-[#34C759]/12 dark:bg-[#30D158]/15",
  },
  {
    name: "Dispensers",
    href: "/customer/dispenser",
    icon: Cpu,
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

const SECONDARY_LINKS: NavItem[] = [
  {
    name: "Saved Addresses",
    href: "/customer/addresses",
    icon: MapPin,
    accentClass: "text-[#007AFF] dark:text-[#0A84FF]",
    activeBgClass: "bg-[#007AFF]/10 dark:bg-[#0A84FF]/15",
  },
  {
    name: "Refer & Earn",
    href: "/customer/referrals",
    icon: Gift,
    accentClass: "text-[#AF52DE] dark:text-[#BF5AF2]",
    activeBgClass: "bg-[#AF52DE]/12 dark:bg-[#BF5AF2]/15",
  },
  {
    name: "Alerts",
    href: "/notifications",
    icon: Bell,
    accentClass: "text-[#FF3B30] dark:text-[#FF453A]",
    activeBgClass: "bg-[#FF3B30]/12 dark:bg-[#FF453A]/15",
  },
];

export default function CustomerShell({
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
  const displayName = session?.user?.name || session?.user?.email || "Customer";
  const initial = displayName.charAt(0).toUpperCase();

  // Pick atmospheric top glow color based on current route (subtle, matching mobile headerGlows)
  const glowGradient = pathname.startsWith("/customer/order")
    ? "from-[#30B0C7]/12 via-[#007AFF]/[0.03] to-transparent dark:from-[#64D2FF]/16 dark:via-[#0A84FF]/[0.04] to-transparent"
    : pathname.startsWith("/customer/orders")
    ? "from-[#34C759]/12 via-[#30B0C7]/[0.03] to-transparent dark:from-[#30D158]/16 dark:via-[#64D2FF]/[0.04] to-transparent"
    : pathname.startsWith("/customer/dispenser")
    ? "from-[#FF9500]/12 via-[#FF3B30]/[0.03] to-transparent dark:from-[#FF9F0A]/16 dark:via-[#FF9500]/[0.04] to-transparent"
    : pathname.startsWith("/customer/referrals") || pathname.startsWith("/profile")
    ? "from-[#AF52DE]/12 via-[#007AFF]/[0.03] to-transparent dark:from-[#BF5AF2]/16 dark:via-[#0A84FF]/[0.04] to-transparent"
    : "from-[#007AFF]/12 via-[#38BDF8]/[0.03] to-transparent dark:from-[#0A84FF]/16 dark:via-[#38BDF8]/[0.04] to-transparent";

  const isRouteActive = (href: string) => {
    if (href === "/customer") return pathname === "/customer";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen flex bg-[#F2F2F7] dark:bg-[#000000] text-[#1C1C1E] dark:text-white antialiased selection:bg-[#007AFF] selection:text-white relative">
      {/* Desktop Apple-Style Translucent Sidebar */}
      <aside className="hidden xl:flex flex-col w-64 shrink-0 sticky top-0 h-screen bg-white/80 dark:bg-[#1C1C1E]/85 backdrop-blur-2xl border-r border-black/[0.05] dark:border-white/[0.06] z-30">
        {/* Brand Header */}
        <div className="px-6 pt-7 pb-5 flex items-center gap-3">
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
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3.5 py-2 space-y-6 overflow-y-auto">
          <div className="space-y-1">
            <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#8E8E93]">
              Menu
            </p>
            {PRIMARY_TABS.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.href);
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
              Account &amp; More
            </p>
            {SECONDARY_LINKS.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.href);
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
                    className={`size-[18px] shrink-0 ${
                      active ? item.accentClass : "text-[#8E8E93]"
                    }`}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Bottom Controls: Theme + Profile + Sign Out */}
        <div className="p-3.5 space-y-2 border-t border-black/[0.05] dark:border-white/[0.06]">
          <div className="flex items-center justify-between px-3 py-2 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]">
            <span className="text-[12.5px] font-semibold text-[#636366] dark:text-[#AEAEB2]">
              Appearance
            </span>
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label="Toggle appearance"
              className="size-8 rounded-full bg-white dark:bg-[#1C1C1E] flex items-center justify-center text-[#1C1C1E] dark:text-white shadow-sm cursor-pointer transition hover:scale-105"
            >
              {isDark ? <Sun className="size-4 text-[#FF9F0A]" /> : <Moon className="size-4 text-[#007AFF]" />}
            </button>
          </div>

          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <Link
              href="/profile"
              className="flex items-center gap-2.5 flex-1 min-w-0 hover:opacity-85 transition"
            >
              <UserAvatar
                initial={initial}
                className="size-9 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white font-bold text-sm flex items-center justify-center shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#1C1C1E] dark:text-white truncate">
                  {displayName}
                </p>
                <p className="text-[11px] font-medium text-[#8E8E93]">
                  Customer
                </p>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              title="Sign Out"
              aria-label="Sign Out"
              className="size-8 rounded-full flex items-center justify-center text-[#FF3B30] hover:bg-[#FF3B30]/10 transition cursor-pointer"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Canvas */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Pinned Top Atmospheric Glow */}
        <div
          className={`pointer-events-none absolute top-0 left-0 right-0 h-60 bg-gradient-to-b ${glowGradient} z-0`}
        />

        <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 pb-28 xl:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile & Tablet Floating Liquid Glass Bottom Tab Bar */}
      <nav
        aria-label="Customer Navigation"
        className="xl:hidden fixed bottom-4 left-4 right-4 z-40 max-w-md mx-auto bg-white/85 dark:bg-[#1C1C1E]/85 backdrop-blur-2xl rounded-full px-2 py-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.55)] flex items-center justify-around"
      >
        {PRIMARY_TABS.map((item) => {
          const Icon = item.icon;
          const active = isRouteActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-full transition-all ${
                active ? item.activeBgClass : ""
              }`}
            >
              <Icon
                className={`size-5 ${
                  active ? item.accentClass : "text-[#8E8E93]"
                }`}
              />
              <span
                className={`text-[10px] font-semibold ${
                  active
                    ? "text-[#1C1C1E] dark:text-white"
                    : "text-[#8E8E93]"
                }`}
              >
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
