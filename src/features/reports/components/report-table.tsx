"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatDate, formatDateTime } from "@/lib/date-utils";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { getStatusTone } from "@/components/shared/status-badge";
import type { ReportColumn, ReportColumnFormat } from "@/features/reports/types/report.types";
import type { ReportRecord } from "@/types/common.types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export interface ReportTableProps {
  columns: ReportColumn[];
  rows: ReportRecord[];
  isLoading?: boolean;
  emptyText?: string;
  className?: string;
  /** Max rows rendered inline (the full set is still exported). */
  maxRows?: number;
  detailsHref?: (row: ReportRecord) => string;
}

const TONE_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info"> = {
  default: "default",
  neutral: "secondary",
  danger: "destructive",
  muted: "outline",
  success: "success",
  warning: "warning",
  info: "info",
};

/** Human formatting for a raw report cell according to its declared column format. */
export function formatReportCell(value: unknown, format: ReportColumnFormat | undefined): React.ReactNode {
  if (value === null || value === undefined || value === "") return <span className="text-muted-foreground">—</span>;
  switch (format) {
    case "currency":
      return <span className="tabular-nums">{formatCurrency(Number(value))}</span>;
    case "number":
      return <span className="tabular-nums">{formatNumber(Number(value))}</span>;
    case "date":
      return <span className="whitespace-nowrap">{formatDate(String(value))}</span>;
    case "datetime":
      return <span className="whitespace-nowrap">{formatDateTime(String(value))}</span>;
    case "boolean":
      return value ? <Badge variant="success">Yes</Badge> : <Badge variant="outline">No</Badge>;
    case "status": {
      const raw = String(value);
      return <Badge variant={TONE_VARIANT[getStatusTone(raw)] ?? "secondary"}>{raw.replace(/_/g, " ")}</Badge>;
    }
    default:
      return typeof value === "object" ? JSON.stringify(value) : String(value);
  }
}

/** Plain-text variant used by the PDF/CSV exporters. */
export function reportCellText(value: unknown, format: ReportColumnFormat | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  switch (format) {
    case "currency":
      return formatCurrency(Number(value));
    case "number":
      return formatNumber(Number(value));
    case "date":
      return formatDate(String(value));
    case "datetime":
      return formatDateTime(String(value));
    case "boolean":
      return value ? "Yes" : "No";
    case "status":
      return String(value).replace(/_/g, " ");
    default:
      return typeof value === "object" ? JSON.stringify(value) : String(value);
  }
}

const ALIGN: Record<string, string> = {
  left: "text-left",
  right: "text-right",
  center: "text-center",
};

export function ReportTable({ columns, rows, isLoading, emptyText = "No rows match the selected filters.", className, maxRows, detailsHref }: ReportTableProps) {
  if (isLoading) {
    return (
      <div className={cn("space-y-2", className)}>
        <Skeleton className="h-9 w-full" />
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
    );
  }

  const visible = maxRows ? rows.slice(0, maxRows) : rows;

  if (rows.length === 0) {
    return <p className={cn("text-muted-foreground rounded-lg border border-dashed px-4 py-10 text-center text-sm", className)}>{emptyText}</p>;
  }

  return (
    <div className={cn("report-list min-w-0 max-w-full", className)}>
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            {columns.map((column) => (
              <TableHead key={column.key} className={cn("whitespace-nowrap", ALIGN[column.align ?? "left"])}>
                {column.label}
              </TableHead>
            ))}
            {detailsHref && <TableHead>Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((row, index) => (
            <TableRow key={index}>
              {columns.map((column) => (
                <TableCell data-label={column.label} key={column.key} className={cn("whitespace-nowrap", ALIGN[column.align ?? "left"], (column.format === "text" || column.key === "product") && "max-w-[280px] min-w-32 whitespace-normal wrap-anywhere")}>
                  {formatReportCell(row[column.key], column.format)}
                </TableCell>
              ))}
              {detailsHref && <TableCell data-label="Actions"><Link className="text-primary underline underline-offset-4" href={detailsHref(row)}>View details</Link></TableCell>}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {maxRows && rows.length > maxRows && (
        <p className="text-muted-foreground px-1 py-2 text-xs">
          Showing the first {maxRows} of {rows.length} rows — export to PDF or CSV for the full report.
        </p>
      )}
    </div>
  );
}
