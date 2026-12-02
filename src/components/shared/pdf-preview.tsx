"use client";

import * as React from "react";
import { Download, FileSpreadsheet } from "lucide-react";

import { cn } from "@/lib/utils";
import { exportTableToCsv, exportTableToPdf, type ExportColumn, type ExportMeta } from "@/lib/pdf-utils";
import { formatDateTime } from "@/lib/date-utils";
import { Button } from "@/components/ui/button";
import { PrintButton } from "@/components/shared/print-button";

export interface PdfPreviewProps {
  title: string;
  subtitle?: string;
  /** Key/value facts rendered in the header (period, generated at, store…). */
  meta?: ExportMeta[];
  /** When provided, enables PDF/CSV export buttons. */
  columns?: ExportColumn[];
  rows?: Record<string, unknown>[];
  summary?: ExportMeta[];
  fileName?: string;
  orientation?: "portrait" | "landscape";
  /** Extra header actions (filters trigger, refresh…). */
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Body padding class. */
  bodyClassName?: string;
}

/**
 * Print/PDF-ready document frame. The `#print-area` id is targeted by the
 * global print stylesheet so only this frame is printed.
 */
export function PdfPreview({
  title,
  subtitle,
  meta,
  columns,
  rows,
  summary,
  fileName,
  orientation = "landscape",
  actions,
  children,
  className,
  bodyClassName,
}: PdfPreviewProps) {
  const canExport = Boolean(columns?.length && rows?.length);

  const buildOptions = () => ({
    title,
    subtitle,
    meta,
    columns: columns ?? [],
    rows: rows ?? [],
    summary,
    fileName: fileName ?? title,
    orientation,
  });

  return (
    <div
      id="print-area"
      className={cn("bg-card text-card-foreground rounded-xl border shadow-xs", className)}
    >
      <div className="flex flex-col gap-3 border-b p-5 sm:flex-row sm:items-start sm:justify-between print:hidden">
        <div className="min-w-0 space-y-1">
          <h2 className="text-lg leading-tight font-semibold">{title}</h2>
          {subtitle && <p className="text-muted-foreground text-sm">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <PrintButton />
          {canExport && (
            <>
              <Button type="button" variant="outline" size="sm" onClick={() => exportTableToPdf(buildOptions())}>
                <Download className="size-4" />
                PDF
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => exportTableToCsv(buildOptions())}>
                <FileSpreadsheet className="size-4" />
                CSV
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="print-only hidden px-5 pt-5 print:block">
        <div className="flex items-start justify-between gap-6 border-b pb-3">
          <div>
            <h1 className="text-xl font-bold">{title}</h1>
            {subtitle && <p className="text-sm">{subtitle}</p>}
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs">
            {meta?.map((item) => (
              <div key={item.label} className="contents">
                <dt className="text-muted-foreground">{item.label}</dt>
                <dd className="font-medium">{item.value}</dd>
              </div>
            ))}
            <dt className="text-muted-foreground">Generated</dt>
            <dd className="font-medium">{formatDateTime(new Date())}</dd>
          </dl>
        </div>
      </div>

      <div className={cn("p-5", bodyClassName)}>{children}</div>

      {summary && summary.length > 0 && (
        <div className="flex flex-wrap justify-end gap-x-8 gap-y-2 border-t px-5 py-4">
          {summary.map((item) => (
            <div key={item.label} className="text-right">
              <div className="text-muted-foreground text-xs">{item.label}</div>
              <div className="font-semibold tabular-nums">{item.value}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
