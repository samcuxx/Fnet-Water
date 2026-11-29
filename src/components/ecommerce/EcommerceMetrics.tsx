"use client";

import React from "react";
import Link from "next/link";

interface MetricCardProps {
  title: string;
  value: string;
  subtitle: string;
  c1: string;
  c2: string;
  href: string;
  icon: React.ReactNode;
}

function MetricCard({
  title,
  value,
  subtitle,
  c1,
  c2,
  href,
  icon,
}: MetricCardProps) {
  return (
    <Link
      href={href}
      className="block bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium truncate">
            {title}
          </p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1 truncate">
            {value}
          </p>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">
            {subtitle}
          </p>
        </div>
        <span
          className="stat-icon-3d"
          style={{ "--c1": c1, "--c2": c2 } as React.CSSProperties}
        >
          {icon}
        </span>
      </div>
    </Link>
  );
}

export default function EcommerceMetrics() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <MetricCard
        title="Daily Water Fulfilled"
        value="4,850 L"
        subtitle="↗ 12.4% vs last month"
        c1="#4299e1"
        c2="#2b6cb0"
        href="/admin/orders"
        icon={
          <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
          </svg>
        }
      />

      <MetricCard
        title="On-Time Delivery"
        value="99.4%"
        subtitle="↗ 1.8% vs last month"
        c1="#48bb78"
        c2="#2f855a"
        href="/admin/deliveries"
        icon={
          <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
            <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
            <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
          </svg>
        }
      />

      <MetricCard
        title="Monthly Revenue"
        value="GH₵ 113,300"
        subtitle="↗ 14.2% MoMo & Card"
        c1="#9f7aea"
        c2="#6b46c1"
        href="/admin/finance/transactions"
        icon={
          <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.75 2.75a.75.75 0 00-1.5 0v1.087a4.5 4.5 0 00-2.42 1.343.75.75 0 101.06 1.06 3 3 0 012.86-.74v4.54a4.5 4.5 0 00-2.42 1.343.75.75 0 101.06 1.06 3 3 0 011.5-.477v1.134a.75.75 0 001.5 0v-1.087a4.5 4.5 0 002.42-1.343.75.75 0 10-1.06-1.06 3 3 0 01-2.86.74v-4.54a4.5 4.5 0 002.42-1.343.75.75 0 10-1.06-1.06 3 3 0 01-1.5.477V2.75z" />
          </svg>
        }
      />

      <MetricCard
        title="Active Dispensers"
        value="1,240"
        subtitle="↗ 8.6% smart units"
        c1="#ed8936"
        c2="#c05621"
        href="/admin/dispensers"
        icon={
          <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.993.883L4 8v8a2 2 0 001.85 1.995L6 18h8a2 2 0 001.995-1.85L16 16V8a1 1 0 00-.883-.993L15 7h-1V6a4 4 0 00-4-4zm0 2a2 2 0 012 2v1H8V6a2 2 0 012-2z" />
          </svg>
        }
      />
    </div>
  );
}
