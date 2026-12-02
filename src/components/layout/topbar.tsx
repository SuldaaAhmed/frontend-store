"use client";

import * as React from "react";

import { PanelLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { BreadcrumbNav } from "@/components/layout/breadcrumb-nav";
import { CommandMenu } from "@/components/layout/command-menu";
import { UserMenu } from "@/components/layout/user-menu";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { NotificationBell } from "@/features/notifications/components/notification-bell";

export interface TopbarProps {
  onToggleSidebar: () => void;
}

export function Topbar({ onToggleSidebar }: TopbarProps) {
  return (
    <header
      data-slot="topbar"
      className="bg-background/80 supports-[backdrop-filter]:bg-background/70 sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b px-3 backdrop-blur md:px-5"
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" onClick={onToggleSidebar} aria-label="Toggle sidebar">
            <PanelLeft />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Toggle sidebar</TooltipContent>
      </Tooltip>

      <BreadcrumbNav className="hidden flex-1 md:flex" />

      <div className="ml-auto flex items-center gap-1 md:ml-0">
        <CommandMenu className="hidden md:flex" />
        <NotificationBell />
        <ThemeToggle />
        <div className="lg:hidden">
          <UserMenu compact align="end" side="bottom" />
        </div>
      </div>
    </header>
  );
}
