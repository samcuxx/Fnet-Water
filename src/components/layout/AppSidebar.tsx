"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useSidebar } from "@/context/SidebarContext";
import Logo from "@/components/brand/Logo";

export interface NavItem {
  name: string;
  href?: string;
  icon: React.ReactNode;
  c1: string;
  c2: string;
  badge?: string;
  subItems?: {
    name: string;
    href: string;
    badge?: string;
  }[];
}

interface AppSidebarProps {
  role?: "ADMIN" | "MANAGER" | "DRIVER" | "AGENT" | "CUSTOMER";
}

export const AppSidebar: React.FC<AppSidebarProps> = ({ role = "ADMIN" }) => {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { isExpanded, isMobileOpen, isHovered, setIsHovered, toggleMobileSidebar } =
    useSidebar();
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);

  // When the mobile drawer is open or sidebar is expanded/hovered, show full names and details
  const isSidebarVisible = isMobileOpen || isExpanded || isHovered;

  const toggleSubmenu = (name: string) => {
    setOpenSubmenu((prev) => (prev === name ? null : name));
  };

  // Nav menus configured for roles
  const navItemsByRole: Record<string, NavItem[]> = {
    ADMIN: [
      {
        name: "Dashboard",
        href: "/admin",
        c1: "#4299e1",
        c2: "#2b6cb0",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M2 4.25A2.25 2.25 0 014.25 2h2.5A2.25 2.25 0 019 4.25v4.5A2.25 2.25 0 016.75 11h-2.5A2.25 2.25 0 012 8.75v-4.5zM2 13.25A2.25 2.25 0 014.25 11h2.5A2.25 2.25 0 019 13.25v2.5A2.25 2.25 0 016.75 18h-2.5A2.25 2.25 0 012 15.75v-2.5zM11 4.25A2.25 2.25 0 0113.25 2h2.5A2.25 2.25 0 0118 4.25v2.5A2.25 2.25 0 0115.75 9h-2.5A2.25 2.25 0 0111 6.75v-2.5zM11 11.25A2.25 2.25 0 0113.25 9h2.5A2.25 2.25 0 0118 11.25v4.5A2.25 2.25 0 0115.75 18h-2.5A2.25 2.25 0 0111 15.75v-4.5z" />
          </svg>
        ),
      },
      {
        name: "Water Orders",
        c1: "#48bb78",
        c2: "#2f855a",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z" />
            <path
              fillRule="evenodd"
              d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z"
              clipRule="evenodd"
            />
          </svg>
        ),
        subItems: [
          { name: "All Orders", href: "/admin/orders" },
          { name: "Deliveries & Dispatch", href: "/admin/deliveries" },
          { name: "Bottle Exchanges", href: "/admin/bottles" },
        ],
      },
      {
        name: "Inventory & Assets",
        c1: "#9f7aea",
        c2: "#6b46c1",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
          </svg>
        ),
        subItems: [
          { name: "Inventory & Stock", href: "/admin/inventory" },
          { name: "Smart Dispensers", href: "/admin/dispensers" },
          { name: "Products Catalog", href: "/admin/products" },
        ],
      },
      {
        name: "Finance & Payments",
        c1: "#ed8936",
        c2: "#c05621",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.75 2.75a.75.75 0 00-1.5 0v1.087a4.5 4.5 0 00-2.42 1.343.75.75 0 101.06 1.06 3 3 0 012.86-.74v4.54a4.5 4.5 0 00-2.42 1.343.75.75 0 101.06 1.06 3 3 0 011.5-.477v1.134a.75.75 0 001.5 0v-1.087a4.5 4.5 0 002.42-1.343.75.75 0 10-1.06-1.06 3 3 0 01-2.86.74v-4.54a4.5 4.5 0 002.42-1.343.75.75 0 10-1.06-1.06 3 3 0 01-1.5.477V2.75z" />
          </svg>
        ),
        subItems: [
          { name: "MoMo & Card Transactions", href: "/admin/finance/transactions" },
          { name: "Installment Contracts", href: "/admin/finance/installments" },
          { name: "Cash & Payouts", href: "/admin/wallet" },
        ],
      },
      {
        name: "Reports & Analytics",
        href: "/admin/reports",
        c1: "#3182ce",
        c2: "#2b6cb0",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
          </svg>
        ),
      },
      {
        name: "Users & Fleet",
        c1: "#805ad5",
        c2: "#553c9a",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
          </svg>
        ),
        subItems: [
          { name: "Staff Directory", href: "/admin/users" },
          { name: "Customer Directory", href: "/admin/customers" },
          { name: "Drivers & Routes", href: "/admin/drivers" },
          { name: "Field Agents", href: "/admin/agents" },
        ],
      },
      {
        name: "Notifications",
        href: "/notifications",
        c1: "#d53f8c",
        c2: "#9b2c60",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
          </svg>
        ),
      },
    ],
    MANAGER: [
      {
        name: "Logistics Hub",
        href: "/manager",
        c1: "#4299e1",
        c2: "#2b6cb0",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M2 4.25A2.25 2.25 0 014.25 2h2.5A2.25 2.25 0 019 4.25v4.5A2.25 2.25 0 016.75 11h-2.5A2.25 2.25 0 012 8.75v-4.5zM2 13.25A2.25 2.25 0 014.25 11h2.5A2.25 2.25 0 019 13.25v2.5A2.25 2.25 0 016.75 18h-2.5A2.25 2.25 0 012 15.75v-2.5zM11 4.25A2.25 2.25 0 0113.25 2h2.5A2.25 2.25 0 0118 4.25v2.5A2.25 2.25 0 0115.75 9h-2.5A2.25 2.25 0 0111 6.75v-2.5zM11 11.25A2.25 2.25 0 0113.25 9h2.5A2.25 2.25 0 0118 11.25v4.5A2.25 2.25 0 0115.75 18h-2.5A2.25 2.25 0 0111 15.75v-4.5z" />
          </svg>
        ),
      },
      {
        name: "Deliveries Queue",
        href: "/manager/deliveries",
        c1: "#48bb78",
        c2: "#2f855a",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
            <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
          </svg>
        ),
      },
      {
        name: "Inventory & Stock",
        href: "/manager/inventory",
        c1: "#9f7aea",
        c2: "#6b46c1",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
          </svg>
        ),
      },
      {
        name: "Smart Dispensers",
        href: "/manager/dispensers",
        c1: "#ed8936",
        c2: "#c05621",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.993.883L4 8v8a2 2 0 001.85 1.995L6 18h8a2 2 0 001.995-1.85L16 16V8a1 1 0 00-.883-.993L15 7h-1V6a4 4 0 00-4-4zm0 2a2 2 0 012 2v1H8V6a2 2 0 012-2z" />
          </svg>
        ),
      },
      {
        name: "Customers & ID",
        href: "/manager/customers",
        c1: "#38b2ac",
        c2: "#2c7a7b",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
          </svg>
        ),
      },
      {
        name: "Cash & Payouts",
        href: "/manager/wallet",
        c1: "#38a169",
        c2: "#2f855a",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
            <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
          </svg>
        ),
      },
      {
        name: "Operational Reports",
        href: "/admin/reports",
        c1: "#3182ce",
        c2: "#2b6cb0",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
          </svg>
        ),
      },
      {
        name: "Notifications",
        href: "/notifications",
        c1: "#d53f8c",
        c2: "#9b2c60",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
          </svg>
        ),
      },
    ],
    DRIVER: [
      {
        name: "Dispatch Dashboard",
        href: "/driver",
        c1: "#4299e1",
        c2: "#2b6cb0",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
            <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
          </svg>
        ),
      },
      {
        name: "Cash & Transactions",
        href: "/driver/transactions",
        c1: "#ed8936",
        c2: "#c05621",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
            <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
          </svg>
        ),
      },
      {
        name: "Notifications",
        href: "/notifications",
        c1: "#d53f8c",
        c2: "#9b2c60",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
          </svg>
        ),
      },
    ],
    AGENT: [
      {
        name: "Agent & Supervisor Hub",
        href: "/agent",
        c1: "#4299e1",
        c2: "#2b6cb0",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
          </svg>
        ),
      },
      {
        name: "Zone Customers",
        href: "/agent#customers",
        c1: "#48bb78",
        c2: "#2f855a",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
          </svg>
        ),
      },
      {
        name: "Register Customer",
        href: "/agent#register",
        c1: "#9f7aea",
        c2: "#6b46c1",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M11 5a3 3 0 11-6 0 3 3 0 016 0zM2.615 16.428a1.224 1.224 0 01-.569-1.047 6.996 6.996 0 0110.87-5.845.75.75 0 00.868-.12 8.46 8.46 0 00-1.534-.916A4.5 4.5 0 008.5 8a4.5 4.5 0 10-.12 8.998c.414 0 .817-.035 1.208-.102a.75.75 0 00.327-.14 7.027 7.027 0 01-7.299-.328zM17 12.5a.75.75 0 00-.75.75v1.5h-1.5a.75.75 0 000 1.5h1.5v1.5a.75.75 0 001.5 0v-1.5h1.5a.75.75 0 000-1.5h-1.5v-1.5A.75.75 0 0017 12.5z" />
          </svg>
        ),
      },
      {
        name: "Notifications",
        href: "/notifications",
        c1: "#d53f8c",
        c2: "#9b2c60",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
          </svg>
        ),
      },
    ],
    CUSTOMER: [
      {
        name: "My Portal",
        href: "/customer",
        c1: "#4299e1",
        c2: "#2b6cb0",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M2 4.25A2.25 2.25 0 014.25 2h2.5A2.25 2.25 0 019 4.25v4.5A2.25 2.25 0 016.75 11h-2.5A2.25 2.25 0 012 8.75v-4.5zM2 13.25A2.25 2.25 0 014.25 11h2.5A2.25 2.25 0 019 13.25v2.5A2.25 2.25 0 016.75 18h-2.5A2.25 2.25 0 012 15.75v-2.5zM11 4.25A2.25 2.25 0 0113.25 2h2.5A2.25 2.25 0 0118 4.25v2.5A2.25 2.25 0 0115.75 9h-2.5A2.25 2.25 0 0111 6.75v-2.5zM11 11.25A2.25 2.25 0 0113.25 9h2.5A2.25 2.25 0 0118 11.25v4.5A2.25 2.25 0 0115.75 18h-2.5A2.25 2.25 0 0111 15.75v-4.5z" />
          </svg>
        ),
      },
      {
        name: "Order Water",
        href: "/customer/order",
        c1: "#38b2ac",
        c2: "#285e61",
        icon: (
          <svg className="size-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
          </svg>
        ),
      },
      {
        name: "My Orders",
        href: "/customer/orders",
        c1: "#48bb78",
        c2: "#2f855a",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z" />
            <path
              fillRule="evenodd"
              d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z"
              clipRule="evenodd"
            />
          </svg>
        ),
      },
      {
        name: "Address Book",
        href: "/customer/addresses",
        c1: "#9f7aea",
        c2: "#6b46c1",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
          </svg>
        ),
      },
      {
        name: "Smart Dispenser",
        href: "/customer/dispenser",
        c1: "#ed8936",
        c2: "#c05621",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.993.883L4 8v8a2 2 0 001.85 1.995L6 18h8a2 2 0 001.995-1.85L16 16V8a1 1 0 00-.883-.993L15 7h-1V6a4 4 0 00-4-4zm0 2a2 2 0 012 2v1H8V6a2 2 0 012-2z" />
          </svg>
        ),
      },
      {
        name: "Refer Friends",
        href: "/customer/referrals",
        c1: "#805ad5",
        c2: "#553c9a",
        icon: (
          <svg className="size-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 6h-2.18c.11-.31.18-.65.18-1a2.5 2.5 0 0 0-5 0c0 .35.07.69.18 1H11a2.5 2.5 0 0 0-5 0c0 .35.07.69.18 1H4a2 2 0 0 0-2 2v3a1 1 0 0 0 1 1h1v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7h1a1 1 0 0 0 1-1V8a2 2 0 0 0-2-2z" />
          </svg>
        ),
      },
      {
        name: "Notifications",
        href: "/notifications",
        c1: "#d53f8c",
        c2: "#9b2c60",
        icon: (
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
          </svg>
        ),
      },
    ],
  };

  const navItems = navItemsByRole[role] || navItemsByRole.ADMIN;

  return (
    <aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`fixed top-0 left-0 z-50 flex flex-col h-screen bg-gradient-to-b from-[#0055a4] to-[#003d7a] text-white shadow-2xl transition-all duration-300 ease-in-out ${
        isSidebarVisible ? "w-64" : "w-[80px]"
      } ${
        isMobileOpen
          ? "translate-x-0 w-64"
          : "-translate-x-full xl:translate-x-0"
      }`}
    >
      {/* Sidebar Header with Centered Brand Logo matching frontend template */}
      <div
        className={`relative border-b border-white/10 transition-all duration-300 ${
          isSidebarVisible
            ? "p-6 flex flex-col items-center text-center gap-3"
            : "h-20 flex items-center justify-center px-0"
        }`}
      >
        {isSidebarVisible && isMobileOpen && (
          <button
            type="button"
            onClick={toggleMobileSidebar}
            aria-label="Close sidebar"
            className="xl:hidden absolute top-4 right-4 text-blue-200 hover:text-white p-1"
          >
            <svg className="size-5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        )}

        <div
          className={`${
            isSidebarVisible ? "w-16 h-16" : "w-11 h-11"
          } bg-gray-50 border border-white/20 rounded-xl flex items-center justify-center overflow-hidden shrink-0 shadow-sm transition-all`}
        >
          <Logo size="md" variant="default" iconOnly />
        </div>

        {isSidebarVisible && (
          <div>
            <h1 className="font-bold text-base leading-tight text-white">FNet Water Hub</h1>
            <p className="text-xs text-blue-200 mt-0.5">Water &amp; Dispenser System</p>
          </div>
        )}
      </div>

      {/* Navigation Links with 3D skeuomorphic icons */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
        {navItems.map((item) => {
          const hasSubItems = item.subItems && item.subItems.length > 0;
          const isItemActive =
            (item.href && pathname === item.href) ||
            item.subItems?.some((sub) => pathname === sub.href);
          const isSubmenuOpen = openSubmenu === item.name || isItemActive;

          return (
            <div key={item.name} className="relative">
              {hasSubItems ? (
                <div>
                  <button
                    type="button"
                    onClick={() => toggleSubmenu(item.name)}
                    className={`flex items-center w-full gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-sm cursor-pointer ${
                      isItemActive
                        ? "bg-white/20 text-white font-medium"
                        : "text-blue-100 hover:bg-white/10"
                    } ${!isSidebarVisible ? "justify-center px-0" : ""}`}
                  >
                    <span
                      className="menu-icon-3d"
                      style={{ "--c1": item.c1, "--c2": item.c2 } as React.CSSProperties}
                    >
                      {item.icon}
                    </span>

                    {isSidebarVisible && (
                      <>
                        <span className="flex-1 text-left truncate">{item.name}</span>
                        <svg
                          className={`size-3.5 text-blue-200 transition-transform ${
                            isSubmenuOpen ? "rotate-180" : ""
                          }`}
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </>
                    )}
                  </button>

                  {isSidebarVisible && isSubmenuOpen && (
                    <div className="pl-11 pr-2 py-1 space-y-1">
                      {item.subItems?.map((sub) => {
                        const isSubActive = pathname === sub.href;
                        return (
                          <Link
                            key={sub.name}
                            href={sub.href}
                            onClick={() => {
                              if (isMobileOpen) toggleMobileSidebar();
                            }}
                            className={`block py-2 px-3 rounded-lg text-xs transition ${
                              isSubActive
                                ? "bg-white/20 text-white font-medium"
                                : "text-blue-100/80 hover:text-white hover:bg-white/10"
                            }`}
                          >
                            {sub.name}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href={item.href || "#"}
                  onClick={() => {
                    if (isMobileOpen) toggleMobileSidebar();
                  }}
                  className={`flex items-center w-full gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-sm ${
                    isItemActive
                      ? "bg-white/20 text-white font-medium"
                      : "text-blue-100 hover:bg-white/10"
                  } ${!isSidebarVisible ? "justify-center px-0" : ""}`}
                >
                  <span
                    className="menu-icon-3d"
                    style={{ "--c1": item.c1, "--c2": item.c2 } as React.CSSProperties}
                  >
                    {item.icon}
                  </span>

                  {isSidebarVisible && (
                    <>
                      <span className="flex-1 text-left truncate">{item.name}</span>
                      {item.badge && (
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-white/20 text-white">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </Link>
              )}
            </div>
          );
        })}

        {/* Logout Action matching frontend template */}
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className={`flex items-center w-full gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-sm text-white hover:bg-white/10 cursor-pointer ${
            !isSidebarVisible ? "justify-center px-0" : ""
          }`}
        >
          <span
            className="menu-icon-3d"
            style={{ "--c1": "#f56565", "--c2": "#c53030" } as React.CSSProperties}
          >
            <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z"
                clipRule="evenodd"
              />
            </svg>
          </span>
          {isSidebarVisible && <span>Logout</span>}
        </button>
      </nav>

      {/* Bottom User & Version Footer */}
      {isSidebarVisible && (
        <div className="px-4 pb-3 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-blue-200/75 select-none">
          <Link href="/profile" className="truncate hover:text-white transition">
            {session?.user?.name || "Account"}
          </Link>
          <span>v2.0.0</span>
        </div>
      )}
    </aside>
  );
};

export default AppSidebar;
