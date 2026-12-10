"use client";

import { CalendarDays, FileText, Hash, RefreshCw } from "lucide-react";

import { formatDateTime } from "@/lib/date-utils";
import type { ReportResult } from "@/features/reports/types/report.types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface ReportHeaderProps {
  report: ReportResult;
  onRefresh?: () => void;
  isFetching?: boolean;
  className?: string;
}

function periodLabel(period: ReportResult["period"]) {
  if (!period.from && !period.to) return "All time";
  const from = period.from ? formatDateTime(period.from) : "…";
  const to = period.to ? formatDateTime(period.to) : "today";
  return `${from} → ${to}`;
}

/** Summary band above a report: period, generation time, row count and KPI chips. */
export function ReportHeader({ report, onRefresh, isFetching, className }: ReportHeaderProps) {
  return (
    <div className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex min-w-0 items-center gap-1">
            <CalendarDays className="size-3.5 shrink-0" />
            {periodLabel(report.period)}
          </span>
          <span className="inline-flex min-w-0 items-center gap-1">
            <FileText className="size-3.5 shrink-0" />
            Generated {formatDateTime(report.generatedAt)}
          </span>
          <span className="inline-flex min-w-0 items-center gap-1">
            <Hash className="size-3.5 shrink-0" />
            {report.totalRows} row{report.totalRows === 1 ? "" : "s"}
          </span>
        </div>
        {onRefresh && (
          <Button type="button" size="sm" variant="ghost" onClick={onRefresh} disabled={isFetching} className="print:hidden">
            <RefreshCw className={isFetching ? "size-4 animate-spin" : "size-4"} />
            Refresh
          </Button>
        )}
      </div>

      {report.summary.length > 0 && (
        <dl className="mt-4 grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
          {report.summary.map((item) => (
            <div key={item.label} className="bg-muted/40 rounded-lg border px-3 py-2">
              <dt className="text-muted-foreground wrap-anywhere text-[11px] uppercase tracking-wide">{item.label}</dt>
              <dd className="wrap-anywhere text-base font-semibold tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export { Badge };
