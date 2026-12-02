import * as React from "react";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";

export interface PageLoaderProps {
  label?: string;
  className?: string;
  fullScreen?: boolean;
}

/** Full-area loader used by route-level `loading.tsx` and auth gates. */
export function PageLoader({ label = "Loading…", className, fullScreen = false }: PageLoaderProps) {
  return (
    <div
      data-slot="page-loader"
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-4 text-center",
        fullScreen ? "min-h-screen" : "min-h-[60vh]",
        className,
      )}
    >
      <div className="relative">
        <div className="bg-primary/15 absolute inset-0 animate-ping rounded-2xl" />
        <div className="bg-primary text-primary-foreground relative flex size-12 items-center justify-center rounded-2xl shadow-md">
          <svg viewBox="0 0 64 64" className="size-7" fill="none" aria-hidden="true">
            <path d="M32 13.5 50 23.5v17L32 50.5 14 40.5v-17l18-10Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
            <path d="M14 23.5l18 10 18-10M32 33.5v17" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div className="space-y-1.5">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-muted-foreground flex items-center justify-center gap-1.5 text-xs">
          <Loader2 className="size-3 animate-spin" />
          {APP_NAME}
        </p>
      </div>
    </div>
  );
}
