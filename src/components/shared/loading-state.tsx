import * as React from "react";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export interface LoadingStateProps {
  label?: React.ReactNode;
  className?: string;
  /** When set, renders N skeleton rows instead of a spinner. */
  rows?: number;
  /** Number of skeleton blocks per row. */
  columns?: number;
  compact?: boolean;
}

export function LoadingState({ label, className, rows, columns = 1, compact = false }: LoadingStateProps) {
  if (rows && rows > 0) {
    return (
      <div data-slot="loading-state" className={cn("space-y-3", className)} aria-busy="true" aria-live="polite">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="flex items-center gap-3">
            {Array.from({ length: columns }).map((__, colIndex) => (
              <Skeleton
                key={colIndex}
                className={cn("h-4 flex-1", colIndex === columns - 1 && "max-w-[30%]")}
              />
            ))}
          </div>
        ))}
        {label && <span className="sr-only">{label}</span>}
      </div>
    );
  }

  return (
    <div
      data-slot="loading-state"
      role="status"
      aria-live="polite"
      className={cn(
        "text-muted-foreground flex items-center justify-center gap-2 text-sm",
        compact ? "py-4" : "py-10",
        className,
      )}
    >
      <Loader2 className="size-4 animate-spin" />
      {label ?? "Loading…"}
    </div>
  );
}
