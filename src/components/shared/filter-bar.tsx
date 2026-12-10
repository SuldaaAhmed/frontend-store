"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface FilterBarProps {
  children: React.ReactNode;
  onReset?: () => void;
  activeCount?: number;
  /** Right-aligned slot (e.g. export buttons). */
  right?: React.ReactNode;
  className?: string;
}

/** Horizontal filter strip with an optional "Reset" button. */
export function FilterBar({ children, onReset, activeCount = 0, right, className }: FilterBarProps) {
  return (
    <div
      data-slot="filter-bar"
      className={cn("flex min-w-0 flex-wrap items-center gap-2", className)}
    >
      <div className="flex min-w-0 flex-[1_1_16rem] flex-wrap items-center gap-2">{children}</div>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {activeCount > 0 && onReset && (
          <Button type="button" variant="ghost" size="sm" onClick={onReset} className="text-muted-foreground">
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        )}
        {right}
      </div>
    </div>
  );
}
