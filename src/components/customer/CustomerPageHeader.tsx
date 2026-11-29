"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { Bell, ChevronLeft, Sun, Moon } from "lucide-react";

interface CustomerPageHeaderProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  rightElement?: React.ReactNode;
  showBrand?: boolean;
}

export default function CustomerPageHeader({
  title,
  subtitle,
  backHref,
  rightElement,
  showBrand = false,
}: CustomerPageHeaderProps) {
  const { data: session } = useSession();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";
  const displayName = session?.user?.name || "Customer";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header className="flex items-center justify-between gap-4 pb-5">
      <div className="flex items-center gap-3 min-w-0">
        {backHref && (
          <Link
            href={backHref}
            aria-label="Go back"
            className="size-10 rounded-full bg-white/85 dark:bg-[#1C1C1E]/85 backdrop-blur-md flex items-center justify-center text-[#1C1C1E] dark:text-white hover:scale-105 transition shrink-0 shadow-[0_2px_10px_rgba(0,0,0,0.04)] dark:shadow-none"
          >
            <ChevronLeft className="size-5" />
          </Link>
        )}

        <div className="min-w-0">
          {showBrand && (
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#007AFF] dark:text-[#0A84FF] mb-0.5">
              F-Net Water
            </p>
          )}
          <h1 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight leading-tight text-[#1C1C1E] dark:text-white truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[13.5px] font-medium text-[#8E8E93] mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {rightElement}

        {/* Mobile/Tablet quick theme toggle (Desktop has it in sidebar) */}
        <button
          type="button"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          aria-label="Toggle appearance"
          className="xl:hidden size-10 rounded-full bg-white/85 dark:bg-[#1C1C1E]/85 backdrop-blur-md flex items-center justify-center text-[#1C1C1E] dark:text-white hover:scale-105 transition cursor-pointer shadow-[0_2px_10px_rgba(0,0,0,0.04)] dark:shadow-none"
        >
          {isDark ? (
            <Sun className="size-[18px] text-[#FF9F0A]" />
          ) : (
            <Moon className="size-[18px] text-[#007AFF]" />
          )}
        </button>

        {/* Alerts Bell */}
        <Link
          href="/notifications"
          aria-label="Alerts"
          className="size-10 rounded-full bg-white/85 dark:bg-[#1C1C1E]/85 backdrop-blur-md flex items-center justify-center text-[#1C1C1E] dark:text-white hover:scale-105 transition shadow-[0_2px_10px_rgba(0,0,0,0.04)] dark:shadow-none"
        >
          <Bell className="size-[18px]" />
        </Link>

        {/* Avatar */}
        <Link
          href="/profile"
          aria-label="Profile"
          className="size-10 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] text-white font-extrabold text-[15px] flex items-center justify-center hover:scale-105 transition shrink-0"
        >
          {initial}
        </Link>
      </div>
    </header>
  );
}
