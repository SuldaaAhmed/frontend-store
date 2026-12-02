import * as React from "react";

import { cn } from "@/lib/utils";

export interface ModulePageContainerProps {
  children: React.ReactNode;
  className?: string;
  /** Tailwind max-width class. */
  maxWidth?: string;
  as?: "div" | "section";
}

/** Consistent page body wrapper: centered, max-width, vertical rhythm. */
export function ModulePageContainer({
  children,
  className,
  maxWidth = "max-w-7xl",
  as: Tag = "div",
}: ModulePageContainerProps) {
  return <Tag className={cn("mx-auto flex w-full flex-col gap-6", maxWidth, className)}>{children}</Tag>;
}

/** Two-column layout: main content + sticky side panel. */
export function ModulePageSplit({
  children,
  aside,
  className,
}: {
  children: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]", className)}>
      <div className="min-w-0 space-y-6">{children}</div>
      {aside && <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">{aside}</aside>}
    </div>
  );
}
