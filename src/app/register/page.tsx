"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import AuthPageLayout from "@/components/layout/AuthPageLayout";

export default function RegisterPage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    referralCode: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get("ref");
      if (ref) {
        setFormData((prev) => ({
          ...prev,
          referralCode: ref.trim().toUpperCase(),
        }));
      }
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const userRole = (session.user as { role?: string }).role;
      const dest =
        userRole === "ADMIN"
          ? "/admin"
          : userRole === "MANAGER"
          ? "/manager"
          : userRole === "DRIVER"
          ? "/driver"
          : userRole === "AGENT"
          ? "/agent"
          : "/customer";
      window.location.replace(dest);
    }
  }, [status, session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }
    if (formData.password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          referralCode: formData.referralCode || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || "Could not create account.");
        setIsLoading(false);
        return;
      }
      setSuccessMsg("Account created. Redirecting to sign in...");
      setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch {
      setErrorMsg("Network error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <AuthPageLayout>
      <div className="space-y-5">
        <div className="text-center">
          <h2 className="text-[22px] font-bold tracking-tight text-[#1C1C1E] dark:text-white">
            Create Account
          </h2>
          <p className="text-[13px] text-[#8E8E93] mt-0.5">
            Order pure water &amp; track deliveries
          </p>
        </div>

        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="rounded-2xl bg-[#FF3B30]/12 text-[#FF3B30] px-4 py-3 text-[13px] font-medium"
            >
              {errorMsg}
            </motion.div>
          )}
          {successMsg && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="rounded-2xl bg-[#34C759]/12 text-[#34C759] px-4 py-3 text-[13px] font-medium"
            >
              {successMsg}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1 px-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Kwame Mensah"
              className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]/40"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1 px-1">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="024 123 4567"
                className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]/40"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1 px-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]/40"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1 px-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Minimum 6 characters"
                className="w-full h-11 pl-4 pr-11 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]/40"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E8E93] p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1 px-1">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                minLength={6}
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                placeholder="Repeat password"
                className="w-full h-11 pl-4 pr-11 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]/40"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((p) => !p)}
                aria-label="Toggle confirm password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E8E93] p-1"
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1 px-1">
              Referral Code (Optional)
            </label>
            <input
              type="text"
              value={formData.referralCode}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  referralCode: e.target.value.toUpperCase(),
                })
              }
              placeholder="FNW-CODE"
              className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]/40"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 mt-2 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? "Creating account..." : "Create Account"}
            {!isLoading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <p className="text-center text-[13px] text-[#8E8E93]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#0A84FF] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthPageLayout>
  );
}
