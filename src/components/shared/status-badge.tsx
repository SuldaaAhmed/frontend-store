import * as React from "react";

import { cn, humanize } from "@/lib/utils";
import { Badge, type BadgeVariant } from "@/components/ui/badge";

export type StatusTone = Extract<BadgeVariant, "success" | "warning" | "info" | "destructive" | "secondary" | "outline">;

const TONES: Record<string, StatusTone> = {
  // generic
  active: "success",
  inactive: "secondary",
  suspended: "destructive",
  enabled: "success",
  disabled: "secondary",
  completed: "success",
  pending: "warning",
  waiting_for_delivery: "warning",
  ready_for_signature: "info",
  submitted: "success",
  not_assigned: "secondary",
  on_delivery: "info",
  partially_completed: "warning",
  partially_received: "warning",
  approved: "success",
  rejected: "destructive",
  cancelled: "destructive",
  // inventory
  in_stock: "success",
  low_stock: "warning",
  out_of_stock: "destructive",
  // deliveries
  assigned: "info",
  in_transit: "info",
  delivered: "success",
  failed: "destructive",
  // reservations / damaged
  fulfilled: "success",
  expired: "destructive",
  disposed: "secondary",
  // notifications
  read: "secondary",
  unread: "info",
};

/** Maps an arbitrary status string onto a badge tone (exact match, then heuristics). */
export function getStatusTone(status: string | null | undefined): StatusTone {
  if (!status) return "secondary";
  const key = status.toLowerCase();
  if (TONES[key]) return TONES[key];
  if (/approv|complet|deliver|fulfill|success|paid|received|in_stock/.test(key)) return "success";
  if (/pend|assign|low|wait|review|processing|scheduled|partial/.test(key)) return "warning";
  if (/reject|fail|cancel|expired|out_of_stock|suspend|inactive|error|overdue|damage|lost/.test(key)) return "destructive";
  if (/transit|info|progress|shipped|open/.test(key)) return "info";
  return "secondary";
}

export interface StatusBadgeProps {
  status: string | null | undefined;
  /** Override the displayed label. */
  label?: React.ReactNode;
  tone?: StatusTone;
  /** Show a leading dot in the tone colour. */
  dot?: boolean;
  className?: string;
}

export function StatusBadge({ status, label, tone, dot = true, className }: StatusBadgeProps) {
  if (!status && !label) return <span className="text-muted-foreground">—</span>;
  const resolvedTone = tone ?? getStatusTone(status);
  return (
    <Badge variant={resolvedTone} className={cn("gap-1.5", className)}>
      {dot && <span className="size-1.5 shrink-0 rounded-full bg-current opacity-80" />}
      {label ?? humanize(status ?? "")}
    </Badge>
  );
}

/** Stock-specific badge for inventory rows. */
export function StockStatusBadge({
  quantity,
  minStockLevel,
  className,
}: {
  quantity: number;
  minStockLevel: number;
  className?: string;
}) {
  const status = quantity <= 0 ? "out_of_stock" : quantity <= minStockLevel ? "low_stock" : "in_stock";
  return <StatusBadge status={status} className={className} />;
}
