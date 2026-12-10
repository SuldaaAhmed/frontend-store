"use client";

import * as React from "react";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

export interface MobileSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Slide-over drawer with the full sidebar for small screens. */
export function MobileSidebar({ open, onOpenChange }: MobileSidebarProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" aria-describedby={undefined} onCloseAutoFocus={(event) => {
        event.preventDefault();
        document.getElementById("sidebar-toggle")?.focus();
      }} className="bg-sidebar text-sidebar-foreground w-72 gap-0 border-sidebar-border p-0 sm:max-w-xs">
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <div className="h-full overflow-hidden">
          <AppSidebar collapsed={false} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
