"use client";

import * as React from "react";
import Link from "next/link";
import { TrendingDown, TrendingUp, Minus, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export type StatTone = "default" | "primary" | "success" | "warning" | "destructive" | "info";

const TONE_CLASS: Record<StatTone, string> = {
  default: "bg-muted text-muted-foreground",
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-[color:var(--warning)]",
  destructive: "bg-destructive/10 text-destructive",
  info: "bg-info/10 text-info",
};

const TREND_UP = "text-success";
const TREND_DOWN = "text-destructive";

export interface StatCardProps {
  title: React.ReactNode;
  value: React.ReactNode;
  icon?: LucideIcon;
  tone?: StatTone;
  hint?: React.ReactNode;
  /** Percentage delta; `invert` flips colouring (e.g. fewer stock-outs is good). */
  trend?: { value: number; invert?: boolean; label?: string };
  loading?: boolean;
  className?: string;
  /** Makes the whole card a link. */
  to?: string;
  onClick?: () => void;
  compact?: boolean;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  tone = "default",
  hint,
  trend,
  loading,
  className,
  to,
  onClick,
  compact = false,
}: StatCardProps) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-muted-foreground wrap-anywhere text-xs font-medium tracking-wide uppercase">{title}</p>
        {Icon && (
          <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", TONE_CLASS[tone])}>
            <Icon className="size-4.5" />
          </span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
        {loading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <p className={cn("min-w-0 wrap-anywhere font-semibold tabular-nums tracking-tight", compact ? "text-xl" : "text-2xl")}>{value}</p>
        )}
        {trend && !loading && (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs font-medium",
              trend.value === 0 ? "text-muted-foreground" : (trend.value > 0) !== Boolean(trend.invert) ? TREND_UP : TREND_DOWN,
            )}
          >
            {trend.value > 0 ? (
              <TrendingUp className="size-3.5" />
            ) : trend.value < 0 ? (
              <TrendingDown className="size-3.5" />
            ) : (
              <Minus className="size-3.5" />
            )}
            {trend.label ?? `${trend.value > 0 ? "+" : ""}${trend.value.toFixed(1)}%`}
          </span>
        )}
      </div>
      {hint && !loading && <p className="text-muted-foreground mt-1.5 wrap-anywhere text-xs">{hint}</p>}
    </>
  );

  const classes = cn(
    "bg-card text-card-foreground min-w-0 rounded-xl border p-3.5 shadow-xs transition-colors",
    (to || onClick) && "hover:border-ring/40 hover:bg-accent/30 cursor-pointer",
    compact ? "p-4" : "sm:p-5",
    className,
  );

  if (to) {
    return (
      <Link href={to} className={classes} aria-label={typeof title === "string" ? title : undefined}>
        {content}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cn(classes, "text-left")}>
        {content}
      </button>
    );
  }
  return <div className={classes}>{content}</div>;
}

export function StatCardGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4", className)}>{children}</div>;
}
