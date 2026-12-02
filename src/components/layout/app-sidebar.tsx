"use client";

import * as React from "react";
import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { cn } from "@/lib/utils";
import { APP_DESCRIPTION, APP_NAME } from "@/lib/constants";
import { DASHBOARD_HOME } from "@/lib/navigation";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { SidebarUser } from "@/components/layout/sidebar-user";
import { SidebarMenuButton } from "@/components/layout/sidebar-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export interface AppSidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
  className?: string;
}

export function AppSidebar({ collapsed = false, onToggle, className }: AppSidebarProps) {
  return (
    <div className={cn("flex h-full flex-col", className)}>
      {/* Brand */}
      <div className={cn("flex h-14 items-center gap-3 border-b border-sidebar-border px-3", collapsed && "justify-center px-0")}>
        <Link href={DASHBOARD_HOME} className="flex min-w-0 items-center gap-3" aria-label={`${APP_NAME} dashboard`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo-icon.svg" alt="" className="size-8 shrink-0" />
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-sm leading-tight font-semibold">{APP_NAME}</span>
              <span className="text-sidebar-foreground/55 block truncate text-[11px]">{APP_DESCRIPTION}</span>
            </span>
          )}
        </Link>
        {!collapsed && onToggle && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onToggle}
                aria-label="Collapse sidebar"
                className="text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent ml-auto flex size-8 items-center justify-center rounded-md cursor-pointer"
              >
                <PanelLeftClose className="size-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Collapse sidebar</TooltipContent>
          </Tooltip>
        )}
      </div>

      {collapsed && onToggle && (
        <div className="flex justify-center border-b border-sidebar-border py-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <SidebarMenuButton onClick={onToggle} collapsed aria-label="Expand sidebar">
                <PanelLeftOpen />
              </SidebarMenuButton>
            </TooltipTrigger>
            <TooltipContent side="right">Expand sidebar</TooltipContent>
          </Tooltip>
        </div>
      )}

      <SidebarNav collapsed={collapsed} className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-3" />

      <SidebarUser collapsed={collapsed} />
    </div>
  );
}
