"use client";

import React, { useEffect } from "react";
import { useSession } from "next-auth/react";
import { SidebarProvider, useSidebar } from "@/context/SidebarContext";
import AppHeader from "./AppHeader";
import AppSidebar from "./AppSidebar";
import Backdrop from "./Backdrop";
import CustomerShell from "@/components/customer/CustomerShell";
import DriverShell from "@/components/driver/DriverShell";
import AgentShell from "@/components/agent/AgentShell";
import ManagerShell from "@/components/manager/ManagerShell";
import { SkeletonAppShell } from "@/components/ui/skeleton";
import type { RoleType } from "@/types/next-auth";

interface AppLayoutProps {
  children: React.ReactNode;
  role?: RoleType | RoleType[];
}

const LayoutContent: React.FC<{
  children: React.ReactNode;
  role?: RoleType | RoleType[];
}> = ({ children, role = "ADMIN" }) => {
  const { data: session } = useSession();
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const isSidebarVisible = isExpanded || isHovered;

  // Render sidebar according to the user's logged-in session role
  const sessionRole = (session?.user as { role?: RoleType })?.role;
  const activeRole: RoleType = sessionRole || (Array.isArray(role) ? role[0] : role);

  if (activeRole === "CUSTOMER") {
    return <CustomerShell>{children}</CustomerShell>;
  }

  if (activeRole === "DRIVER") {
    return <DriverShell>{children}</DriverShell>;
  }

  if (activeRole === "AGENT") {
    return <AgentShell>{children}</AgentShell>;
  }

  if (activeRole === "MANAGER") {
    return <ManagerShell>{children}</ManagerShell>;
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 antialiased selection:bg-[#0055a4] selection:text-white overflow-hidden">
      <AppSidebar role={activeRole} />
      <Backdrop />

      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${
          isSidebarVisible ? "xl:ml-64" : "xl:ml-[80px]"
        } ${isMobileOpen ? "ml-0" : ""}`}
      >
        <AppHeader />
        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-[1600px] mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export const AppLayout: React.FC<AppLayoutProps> = ({ children, role = "ADMIN" }) => {
  const { data: session, status } = useSession();

  // 1. Client-Side Authentication Guard: immediately redirect unauthenticated visitors
  useEffect(() => {
    if (status === "unauthenticated") {
      window.location.replace("/login");
    }
  }, [status]);

  // 2. Back-Forward Cache (bfcache) Defeater:
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        window.location.reload();
      }
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  // 3. Client Role Enforcement (ADMIN has oversight on ADMIN and MANAGER operations)
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const userRole = (session.user as { role?: RoleType }).role;
      if (role && userRole) {
        const allowedRoles: RoleType[] = Array.isArray(role) ? role : [role];
        const isAllowed =
          userRole === "ADMIN" ||
          allowedRoles.includes(userRole);

        if (!isAllowed) {
          const dest =
            userRole === "MANAGER"
              ? "/manager"
              : userRole === "DRIVER"
              ? "/driver"
              : userRole === "AGENT"
              ? "/agent"
              : "/customer";
          window.location.replace(dest);
        }
      }
    }
  }, [status, session, role]);

  // If session is loading, show clean skeleton shell rather than raw spinner
  if (status === "loading") {
    return <SkeletonAppShell />;
  }

  // Never render protected children if unauthenticated
  if (status === "unauthenticated" || !session) {
    return null;
  }

  return (
    <SidebarProvider>
      <LayoutContent role={role}>{children}</LayoutContent>
    </SidebarProvider>
  );
};

export default AppLayout;
