"use client";

import React from "react";
import Link from "next/link";

export interface StatCardProps {
  title: string;
  value: React.ReactNode;
  subtitle?: string;
  c1?: string;
  c2?: string;
  icon: React.ReactNode;
  href?: string;
  onClick?: () => void;
  valueClassName?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  c1 = "#4299e1",
  c2 = "#2b6cb0",
  icon,
  href,
  onClick,
  valueClassName = "text-gray-900 dark:text-white",
}: StatCardProps) {
  const inner = (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium truncate">
          {title}
        </p>
        <p className={`text-2xl font-bold mt-1 truncate ${valueClassName}`}>
          {value}
        </p>
        {subtitle && (
          <p className="text-xs text-gray-400 dark:text-gray-500 font-medium mt-1 truncate">
            {subtitle}
          </p>
        )}
      </div>
      <span
        className="stat-icon-3d shrink-0"
        style={{ "--c1": c1, "--c2": c2 } as React.CSSProperties}
      >
        {icon}
      </span>
    </div>
  );

  const cardClasses =
    "block w-full text-left bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md transition-shadow";

  if (href) {
    return (
      <Link href={href} className={cardClasses}>
        {inner}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${cardClasses} cursor-pointer`}>
        {inner}
      </button>
    );
  }

  return <div className={cardClasses}>{inner}</div>;
}

export default StatCard;
