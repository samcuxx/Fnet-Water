"use client";

import React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Bell, ChevronLeft } from "lucide-react";
import UserAvatar from "@/components/ui/UserAvatar";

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
  const displayName = session?.user?.name || "Customer";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 pb-5">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {backHref && (
          <Link
            href={backHref}
            aria-label="Go back"
            className="size-10 rounded-full bg-white/85 dark:bg-[#1C1C1E]/85 backdrop-blur-md flex items-center justify-center text-[#1C1C1E] dark:text-white hover:scale-105 transition shrink-0 shadow-[0_2px_10px_rgba(0,0,0,0.04)] dark:shadow-none"
          >
            <ChevronLeft className="size-5" />
          </Link>
        )}

        <div className="min-w-0 flex-1">
          {showBrand && (
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#007AFF] dark:text-[#0A84FF] mb-0.5">
              F-Net Water
            </p>
          )}
          <h1 className="text-[24px] sm:text-[32px] font-extrabold tracking-tight leading-tight text-[#1C1C1E] dark:text-white break-words">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[13.5px] font-medium text-[#8E8E93] mt-0.5 break-words">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {rightElement}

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
          className="hover:scale-105 transition shrink-0"
        >
          <UserAvatar initial={initial} />
        </Link>
      </div>
    </header>
  );
}
