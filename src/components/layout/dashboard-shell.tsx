"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { SIDEBAR_COLLAPSED_STORAGE_KEY } from "@/lib/constants";
import { useIsMobile } from "@/hooks/use-mobile";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import { Topbar } from "@/components/layout/topbar";

interface SidebarContextValue {
  collapsed: boolean;
  isMobile: boolean;
  toggle: () => void;
  setCollapsed: (value: boolean) => void;
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

export function useSidebar(): SidebarContextValue {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used within <DashboardShell>");
  return ctx;
}

/* Sidebar collapse preference — persisted in localStorage and shared across tabs. */
const SIDEBAR_EVENT = "stockflow:sidebar-collapsed";

function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function getServerCollapsed(): boolean {
  return false;
}

function writeCollapsed(value: boolean): void {
  try {
    window.localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, value ? "1" : "0");
  } catch {
    /* storage unavailable — keep in-memory only */
  }
  window.dispatchEvent(new Event(SIDEBAR_EVENT));
}

function subscribeCollapsed(onChange: () => void): () => void {
  window.addEventListener(SIDEBAR_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SIDEBAR_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile();
  const pathname = usePathname();

  // The collapsed preference lives in localStorage; `useSyncExternalStore` keeps it in sync
  // across tabs without a setState-in-effect cascade on mount.
  const collapsed = React.useSyncExternalStore(subscribeCollapsed, readCollapsed, getServerCollapsed);
  const setCollapsed = React.useCallback((value: boolean) => writeCollapsed(value), []);
  const toggle = React.useCallback(() => writeCollapsed(!readCollapsed()), []);

  // Close the mobile drawer whenever the route changes — adjusted during render, no effect.
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [lastPathname, setLastPathname] = React.useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
  } else if (mobileOpen && !isMobile) {
    setMobileOpen(false);
  }

  const value = React.useMemo<SidebarContextValue>(
    () => ({ collapsed, isMobile, toggle, setCollapsed }),
    [collapsed, isMobile, toggle, setCollapsed],
  );

  return (
    <SidebarContext.Provider value={value}>
      <div className="bg-background min-h-dvh">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2">
          Skip to content
        </a>
        <aside
          data-slot="desktop-sidebar"
          className={cn(
            "bg-sidebar text-sidebar-foreground fixed inset-y-0 left-0 z-30 hidden border-r border-sidebar-border transition-[width] duration-200 ease-linear lg:block",
            collapsed ? "w-sidebar-collapsed" : "w-sidebar",
          )}
        >
          <AppSidebar collapsed={collapsed} onToggle={toggle} />
        </aside>

        <MobileSidebar open={mobileOpen} onOpenChange={setMobileOpen} />

        <div
          className={cn(
            "flex min-h-dvh min-w-0 flex-col transition-[padding] duration-200 ease-linear",
            collapsed ? "lg:pl-sidebar-collapsed" : "lg:pl-sidebar",
          )}
        >
          <Topbar onToggleSidebar={() => (isMobile ? setMobileOpen(true) : toggle())} />
          <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 px-4 py-5 sm:p-5 md:p-6 xl:p-7">{children}</main>
        </div>
      </div>
    </SidebarContext.Provider>
  );
}
