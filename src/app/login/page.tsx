"use client";

import React, { useState, useRef, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn, getSession, useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Lock, Smartphone, ArrowRight } from "lucide-react";
import AuthPageLayout from "@/components/layout/AuthPageLayout";

interface DemoAccount {
  role: string;
  label: string;
  identifier: string;
  password: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  { role: "ADMIN", label: "Admin", identifier: "admin@fnetwater.com", password: "admin123" },
  { role: "MANAGER", label: "Manager", identifier: "manager@fnetwater.com", password: "manager123" },
  { role: "DRIVER", label: "Driver", identifier: "driver@fnetwater.com", password: "driver123" },
  { role: "AGENT", label: "Agent", identifier: "agent@fnetwater.com", password: "agent123" },
  { role: "CUSTOMER", label: "Customer", identifier: "customer@fnetwater.com", password: "customer123" },
];

function LoginContent() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const urlError = searchParams.get("error");
  const { data: session, status } = useSession();

  const [authMethod, setAuthMethod] = useState<"password" | "sms">("password");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [smsStep, setSmsStep] = useState<1 | 2>(1);
  const [phone, setPhone] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", ""]);
  const [countdown, setCountdown] = useState(0);
  const [devOtp, setDevOtp] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(urlError || null);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const getRoleDestination = (role?: string) => {
    switch (role) {
      case "ADMIN":
        return "/admin";
      case "MANAGER":
        return "/manager";
      case "DRIVER":
        return "/driver";
      case "AGENT":
        return "/agent";
      default:
        return "/customer";
    }
  };

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const destination =
        callbackUrl || getRoleDestination((session.user as { role?: string }).role);
      window.location.replace(destination);
    }
  }, [status, session, callbackUrl]);

  useEffect(() => {
    if (countdown <= 0) return;
    const interval = setInterval(() => setCountdown((prev) => prev - 1), 1000);
    return () => clearInterval(interval);
  }, [countdown]);

  useEffect(() => {
    if (smsStep === 2 && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [smsStep]);

  const handleSelectDemo = (account: DemoAccount) => {
    setAuthMethod("password");
    setSmsStep(1);
    setIdentifier(account.identifier);
    setPassword(account.password);
    setErrorMsg(null);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!identifier.trim() || !password) {
      setErrorMsg("Please enter your email or phone number and password.");
      return;
    }
    setIsLoading(true);
    try {
      const res = await signIn("credentials", {
        redirect: false,
        identifier: identifier.trim(),
        password,
        isOtp: "false",
      });
      if (res?.error) {
        setErrorMsg(res.error);
        setIsLoading(false);
        return;
      }
      const nextSession = await getSession();
      const destination = callbackUrl || getRoleDestination(nextSession?.user?.role);
      window.location.replace(destination);
    } catch {
      setErrorMsg("An unexpected sign in error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setDevOtp(null);
    const trimmedPhone = phone.trim();
    if (!trimmedPhone) {
      setErrorMsg("Please enter your phone number.");
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: trimmedPhone }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || "Failed to send verification code.");
        setIsLoading(false);
        return;
      }
      setSmsStep(2);
      setCountdown(60);
      if (data.devOtp) setDevOtp(data.devOtp);
      setOtpDigits(["", "", "", "", ""]);
    } catch {
      setErrorMsg("Failed to dispatch code. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDigitChange = (index: number, val: string) => {
    const cleaned = val.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...otpDigits];
      next[index] = "";
      setOtpDigits(next);
      return;
    }
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, 5).split("");
      const next = [...otpDigits];
      for (let i = 0; i < 5; i++) next[i] = pasted[i] || "";
      setOtpDigits(next);
      inputRefs.current[Math.min(pasted.length, 4)]?.focus();
      return;
    }
    const next = [...otpDigits];
    next[index] = cleaned[0];
    setOtpDigits(next);
    if (index < 4) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 5);
    if (!pasted) return;
    const next = [...otpDigits];
    for (let i = 0; i < 5; i++) next[i] = pasted[i] || "";
    setOtpDigits(next);
    inputRefs.current[Math.min(pasted.length, 4)]?.focus();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const fullCode = otpDigits.join("");
    if (fullCode.length < 5) {
      setErrorMsg("Please enter the complete 5-digit verification code.");
      return;
    }
    setIsLoading(true);
    try {
      const res = await signIn("credentials", {
        redirect: false,
        identifier: phone.trim(),
        otpCode: fullCode,
        isOtp: "true",
      });
      if (res?.error) {
        setErrorMsg(res.error);
        setIsLoading(false);
        return;
      }
      const nextSession = await getSession();
      const destination = callbackUrl || getRoleDestination(nextSession?.user?.role);
      window.location.replace(destination);
    } catch {
      setErrorMsg("Failed to verify code. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <AuthPageLayout>
      <div className="space-y-5">
        <div className="text-center">
          <h2 className="text-[22px] font-bold tracking-tight text-[#1C1C1E] dark:text-white">
            Sign In
          </h2>
          <p className="text-[13px] text-[#8E8E93] mt-0.5">
            Access your account
          </p>
        </div>

        {/* Segmented Auth Method Pill */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]">
          <button
            type="button"
            onClick={() => {
              setAuthMethod("password");
              setErrorMsg(null);
            }}
            className={`h-9 rounded-full text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              authMethod === "password"
                ? "bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white shadow-sm"
                : "text-[#8E8E93]"
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            Password
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMethod("sms");
              setErrorMsg(null);
            }}
            className={`h-9 rounded-full text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              authMethod === "sms"
                ? "bg-white dark:bg-[#1C1C1E] text-[#1C1C1E] dark:text-white shadow-sm"
                : "text-[#8E8E93]"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            SMS Code
          </button>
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
        </AnimatePresence>

        {authMethod === "password" ? (
          <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1.5 px-1">
                Email or Phone
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="email@example.com or 024..."
                className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]/40"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5 px-1">
                <label className="text-[12px] font-semibold text-[#8E8E93]">
                  Password
                </label>
                <Link
                  href="/reset-password"
                  className="text-[12px] font-semibold text-[#0A84FF] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full h-11 pl-4 pr-11 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-white p-1"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 mt-1 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? "Signing in..." : "Sign In"}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        ) : smsStep === 1 ? (
          <form onSubmit={handleSendCode} className="space-y-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#8E8E93] mb-1.5 px-1">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="024 123 4567"
                className="w-full h-11 px-4 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]/40"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? "Sending code..." : "Send Verification Code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <p className="text-[13px] text-[#8E8E93] text-center">
              Enter the 5-digit code sent to <strong className="text-[#1C1C1E] dark:text-white">{phone}</strong>
            </p>

            {devOtp && (
              <div className="rounded-2xl bg-[#0A84FF]/10 text-[#0A84FF] px-3 py-2 text-center text-[12px] font-semibold">
                Test Code: {devOtp}
              </div>
            )}

            <div className="flex justify-center gap-2.5" onPaste={handlePaste}>
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className="w-11 h-12 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] text-center text-[18px] font-bold text-[#1C1C1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-full bg-[#0A84FF] text-white text-[14px] font-semibold disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? "Verifying..." : "Verify & Sign In"}
            </button>

            <div className="flex items-center justify-between text-[12px] text-[#8E8E93] px-1">
              <button
                type="button"
                onClick={() => setSmsStep(1)}
                className="font-semibold hover:text-[#1C1C1E] dark:hover:text-white"
              >
                Change number
              </button>
              <button
                type="button"
                disabled={countdown > 0}
                onClick={handleSendCode}
                className="font-semibold text-[#0A84FF] disabled:text-[#8E8E93]"
              >
                {countdown > 0 ? `Resend in ${countdown}s` : "Resend code"}
              </button>
            </div>
          </form>
        )}

        {/* Quick Test Accounts (Maintained) */}
        <div className="pt-4 border-t border-[#F2F2F7] dark:border-[#2C2C2E] space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#8E8E93] text-center">
            Quick Test Accounts
          </p>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {DEMO_ACCOUNTS.map((acc) => {
              const selected = identifier === acc.identifier;
              return (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => handleSelectDemo(acc)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
                    selected
                      ? "bg-[#0A84FF] text-white"
                      : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C]"
                  }`}
                >
                  {acc.label}
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-center text-[13px] text-[#8E8E93]">
          New to FNet Water?{" "}
          <Link href="/register" className="font-semibold text-[#0A84FF] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </AuthPageLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <AuthPageLayout>
          <div className="space-y-4 animate-pulse">
            <div className="h-6 w-28 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] mx-auto" />
            <div className="h-10 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="h-11 w-full rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="h-11 w-full rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
            <div className="h-11 w-full rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E]" />
          </div>
        </AuthPageLayout>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
