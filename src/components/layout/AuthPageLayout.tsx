"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import Logo from "../brand/Logo";

interface AuthPageLayoutProps {
  children: React.ReactNode;
  glass?: boolean;
}

export default function AuthPageLayout({ children, glass = false }: AuthPageLayoutProps) {
  const { setTheme } = useTheme();

  // Enforce light mode on authentication pages
  useEffect(() => {
    setTheme("light");
  }, [setTheme]);

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-[#0B1F3A] selection:bg-[#0055a4] selection:text-white">
      {/* Background image + dark blue atmospheric overlay + blurred orbs matching frontend template */}
      <div className="absolute inset-0">
        <Image
          src="/images/auth/auth-illustration.jpg"
          alt="FNet Water Hub Pure Water Delivery"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-40"
        />
      </div>
      <div className="absolute inset-0 bg-blue-900/50" />
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-white/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4 sm:p-6">
        <div className="w-full max-w-md">
          {/* Top Centered Brand Header matching frontend LoginPage */}
          <div className="flex flex-col items-center mb-6">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center mb-4 overflow-hidden border border-white/30 shadow-lg">
              <Logo size="md" variant="dark" iconOnly />
            </div>
            <h1 className="text-2xl font-bold text-center" style={{ color: "#D4AF37" }}>
              FNet Water Hub
            </h1>
            <p className="text-white/80 text-sm mt-1 text-center">
              Water Supply &amp; Smart Dispenser System
            </p>
          </div>

          {/* Glassmorphic Card */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className={`rounded-2xl backdrop-blur-xl shadow-2xl p-6 sm:p-8 ${
              glass
                ? "bg-white/10 border border-white/20 text-white"
                : "bg-white/95 border border-white/30 text-gray-900"
            }`}
          >
            {children}
          </motion.div>

          {/* Footer Bar */}
          <div className="mt-5 flex items-center justify-between text-xs text-white/70 px-1">
            <Link href="/" className="hover:text-white transition font-medium">
              ← Back to Home
            </Link>
            <span>&copy; {new Date().getFullYear()} FNet Water Hub · Ghana</span>
          </div>
        </div>
      </div>
    </div>
  );
}
