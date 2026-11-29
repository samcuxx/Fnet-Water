"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { Sun, Moon, ArrowLeft } from "lucide-react";
import Logo from "../brand/Logo";

interface AuthPageLayoutProps {
  children: React.ReactNode;
  glass?: boolean;
}

export default function AuthPageLayout({ children }: AuthPageLayoutProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden bg-[#F2F2F7] dark:bg-[#000000] text-[#1C1C1E] dark:text-white antialiased selection:bg-[#007AFF] selection:text-white">
      {/* Subtle Apple Health Atmospheric Top Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[380px] bg-gradient-to-b from-[#007AFF]/14 via-[#30B0C7]/[0.04] to-transparent dark:from-[#0A84FF]/18 dark:via-[#64D2FF]/[0.05] to-transparent z-0"
      />

      {/* Top Bar */}
      <div className="relative z-10 max-w-md mx-auto px-4 pt-5 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 dark:bg-[#1C1C1E]/85 backdrop-blur-md text-[13px] font-semibold text-[#1C1C1E] dark:text-white shadow-[0_2px_10px_rgba(0,0,0,0.04)] dark:shadow-none hover:scale-[1.02] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Home
        </Link>

        <button
          type="button"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          aria-label="Toggle appearance"
          className="size-9 rounded-full bg-white/80 dark:bg-[#1C1C1E]/85 backdrop-blur-md flex items-center justify-center text-[#1C1C1E] dark:text-white shadow-[0_2px_10px_rgba(0,0,0,0.04)] dark:shadow-none hover:scale-105 transition cursor-pointer"
        >
          {isDark ? (
            <Sun className="size-4 text-[#FF9F0A]" />
          ) : (
            <Moon className="size-4 text-[#007AFF]" />
          )}
        </button>
      </div>

      <div className="relative z-10 flex items-center justify-center px-4 py-6 sm:py-10">
        <div className="w-full max-w-md">
          {/* Clean Brand Header */}
          <div className="flex flex-col items-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-white dark:bg-[#1C1C1E] flex items-center justify-center mb-3.5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:shadow-none">
              <Logo size="md" iconOnly />
            </div>
            <h1 className="text-[24px] font-extrabold tracking-tight text-[#1C1C1E] dark:text-white text-center">
              FNet Water Hub
            </h1>
            <p className="text-[13px] font-medium text-[#8E8E93] mt-0.5 text-center">
              Pure Water Supply &amp; Smart Dispensers
            </p>
          </div>

          {/* Borderless Apple-style Surface Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 sm:p-8 shadow-[0_4px_24px_rgba(0,0,0,0.04)] dark:shadow-none"
          >
            {children}
          </motion.div>

          <p className="mt-6 text-center text-[12px] font-medium text-[#8E8E93]">
            &copy; {new Date().getFullYear()} FNet Water Hub
          </p>
        </div>
      </div>
    </div>
  );
}
