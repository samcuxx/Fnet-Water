"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useSidebar } from "@/context/SidebarContext";
import ThemeToggleButton from "@/components/common/ThemeToggleButton";
import NotificationDropdown from "@/components/header/NotificationDropdown";

export const AppHeader: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { isMobileOpen, toggleMobileSidebar } = useSidebar();
  const [term, setTerm] = useState("");

  const displayName = session?.user?.name || session?.user?.email || "User";
  const userRole = (session?.user as { role?: string })?.role || "USER";
  const isCustomerPortal = pathname.startsWith("/customer");

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = term.trim();
    if (!q) return;
    const target = isCustomerPortal
      ? `/customer/orders?q=${encodeURIComponent(q)}`
      : `/admin/orders?q=${encodeURIComponent(q)}`;
    router.push(target);
  };

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between gap-4 transition-colors">
      {/* Left: Mobile menu toggle + Search bar */}
      <div className="flex items-center gap-4 flex-1">
        <button
          type="button"
          onClick={toggleMobileSidebar}
          aria-label="Toggle navigation menu"
          className="xl:hidden flex items-center justify-center size-9 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
        >
          {isMobileOpen ? (
            <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          ) : (
            <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                clipRule="evenodd"
              />
            </svg>
          )}
        </button>

        <form onSubmit={submitSearch} className="relative max-w-md w-full hidden sm:block">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="search"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search orders, bottles, or customers..."
            aria-label="Search orders, bottles, or customers"
            className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0055a4]/20 focus:border-[#0055a4] text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400"
          />
        </form>
      </div>

      {/* Right: Notifications, Theme & User profile */}
      <div className="flex items-center gap-3">
        <NotificationDropdown />
        <ThemeToggleButton />

        <Link
          href="/profile"
          className="hidden md:flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-700 hover:opacity-85 transition"
        >
          <div className="w-8 h-8 bg-[#0055a4]/10 dark:bg-[#0055a4]/30 rounded-full flex items-center justify-center text-[#0055a4] dark:text-blue-300 font-bold text-xs">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="text-sm leading-tight">
            <p className="font-medium text-gray-900 dark:text-white">{displayName}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
              {userRole.toLowerCase()}
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
};

export default AppHeader;
