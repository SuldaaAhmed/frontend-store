import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** Optional badge/next to the title (e.g. status pill). */
  badge?: React.ReactNode;
  /** Renders a "Back" link above the title. */
  backHref?: string;
  backLabel?: string;
  className?: string;
}

export function PageHeader({
  title,
  description,
  actions,
  badge,
  backHref,
  backLabel = "Back",
  className,
}: PageHeaderProps) {
  return (
    <div data-slot="page-header" className={cn("flex min-w-0 flex-wrap items-start justify-between gap-x-6 gap-y-3", className)}>
      <div className="min-w-0 flex-[1_1_18rem] space-y-1.5">
        {backHref && (
          <Link
            href={backHref}
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs font-medium transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            {backLabel}
          </Link>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="min-w-0 wrap-anywhere text-2xl leading-tight font-semibold tracking-tight sm:text-[28px]">{title}</h1>
          {badge}
        </div>
        {description && <p className="text-muted-foreground max-w-3xl text-sm">{description}</p>}
      </div>
      {actions && <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
