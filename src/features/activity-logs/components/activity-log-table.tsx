"use client";

import { Activity, CheckCircle2, LogIn, LogOut, Pencil, Plus, RefreshCw, Trash2, XCircle, Ban, ClipboardCheck, Download, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/date-utils";
import { ACTIVITY_ACTION_LABELS, type ActivityAction } from "@/lib/constants";
import type { ActivityLog } from "@/features/activity-logs/types/activity-log.types";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export interface ActivityLogTableProps {
  data: ActivityLog[];
  isLoading?: boolean;
}

const ACTION_ICONS: Record<ActivityAction, LucideIcon> = {
  create: Plus,
  update: Pencil,
  delete: Trash2,
  login: LogIn,
  logout: LogOut,
  approve: CheckCircle2,
  reject: XCircle,
  cancel: Ban,
  fulfill: ClipboardCheck,
  dispose: Trash2,
  status_change: RefreshCw,
  export: Download,
};

const ACTION_TONES: Record<ActivityAction, string> = {
  create: "bg-success/15 text-success",
  update: "bg-info/15 text-info",
  delete: "bg-destructive/15 text-destructive",
  login: "bg-primary/15 text-primary",
  logout: "bg-muted text-muted-foreground",
  approve: "bg-success/15 text-success",
  reject: "bg-destructive/15 text-destructive",
  cancel: "bg-warning/25 text-warning-foreground",
  fulfill: "bg-primary/15 text-primary",
  dispose: "bg-destructive/15 text-destructive",
  status_change: "bg-info/15 text-info",
  export: "bg-muted text-muted-foreground",
};

export function ActivityActionIcon({ action, className }: { action: ActivityAction; className?: string }) {
  const Icon = ACTION_ICONS[action] ?? Activity;
  return (
    <span className={cn("inline-flex size-7 shrink-0 items-center justify-center rounded-full", ACTION_TONES[action] ?? "bg-muted text-muted-foreground", className)} title={ACTIVITY_ACTION_LABELS[action] ?? action}>
      <Icon className="size-3.5" />
    </span>
  );
}

/** Timeline-style list of audit events (used on narrow screens / detail panels). */
export function ActivityTimeline({ logs, className }: { logs: ActivityLog[]; className?: string }) {
  if (logs.length === 0) return <p className={cn("text-muted-foreground py-6 text-center text-sm", className)}>No activity recorded.</p>;
  return (
    <ol className={cn("relative space-y-4 pl-1", className)}>
      {logs.map((log) => (
        <li key={log.id} className="flex gap-3">
          <ActivityActionIcon action={log.action} />
          <div className="min-w-0 flex-1">
            <p className="text-sm">
              <span className="font-medium">{log.userName ?? "System"}</span>{" "}
              <span className="text-muted-foreground">{log.description.replace(/^[^—]+—\s*/, "")}</span>
            </p>
            <p className="text-muted-foreground text-[11px]">
              {formatDateTime(log.createdAt)} · <span className="font-mono">{log.entity}</span>
              {log.entityId ? ` #${log.entityId}` : ""}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ActivityLogTable({ data, isLoading }: ActivityLogTableProps) {
  const columns: ColumnDef<ActivityLog>[] = [
    {
      key: "createdAt",
      header: "When",
      sortable: true,
      cell: (row) => <span className="whitespace-nowrap text-xs">{formatDateTime(row.createdAt)}</span>,
    },
    {
      key: "action",
      header: "Action",
      sortable: true,
      cell: (row) => (
        <span className="flex items-center gap-2">
          <ActivityActionIcon action={row.action} />
          <span className="whitespace-nowrap text-sm">{ACTIVITY_ACTION_LABELS[row.action] ?? row.action}</span>
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      cell: (row) => <span className="block max-w-xl text-sm">{row.description}</span>,
    },
    {
      key: "entity",
      header: "Entity",
      hideBelow: "md",
      sortable: true,
      cell: (row) => (
        <span className="flex items-center gap-1">
          <Badge variant="outline" className="font-mono text-[10px]">
            {row.entity}
          </Badge>
          {row.entityId && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground font-mono text-[10px]">#{row.entityId.slice(0, 12)}</span>
              </TooltipTrigger>
              <TooltipContent>{row.entityId}</TooltipContent>
            </Tooltip>
          )}
        </span>
      ),
    },
    {
      key: "userName",
      header: "User",
      hideBelow: "lg",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground">{row.userName ?? "System"}</span>,
    },
    {
      key: "ipAddress",
      header: "IP",
      hideBelow: "xl",
      cell: (row) => <span className="text-muted-foreground font-mono text-[11px]">{row.ipAddress ?? "—"}</span>,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(row) => row.id}
      isLoading={isLoading}
      emptyIcon={<Activity className="size-6" />}
      emptyTitle="No activity found"
      emptyDescription="Actions performed in StockFlow will appear here."
    />
  );
}
