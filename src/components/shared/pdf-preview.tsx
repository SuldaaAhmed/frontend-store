"use client";

import * as React from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { exportDailyStockPdf, exportDailyStockPng, exportTableToCsv, exportTableToPdf, type ExportColumn, type ExportMeta } from "@/lib/pdf-utils";
import { formatDateTime } from "@/lib/date-utils";
import Image from "next/image";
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
  dailyStockPage?: { image: string | null; warning?: string; pngFileName: string };
  /** Extra header actions (filters trigger, refresh…). */
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Body padding class. */
  bodyClassName?: string;
  printButtonClassName?: string;
  exportButtonClassName?: string;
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
  dailyStockPage,
  actions,
  children,
  className,
  bodyClassName,
  printButtonClassName,
  exportButtonClassName,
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
      data-daily-stock={dailyStockPage ? "" : undefined}
      className={cn("bg-card text-card-foreground min-w-0 rounded-xl border shadow-xs", className)}
    >
      <div className="flex flex-col gap-3 border-b p-3 sm:p-5 lg:flex-row lg:items-start lg:justify-between print:hidden">
        <div className="min-w-0 space-y-1">
          <h2 className="wrap-anywhere text-lg leading-tight font-semibold">{title}</h2>
          {subtitle && <p className="text-muted-foreground text-sm">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <PrintButton className={printButtonClassName} disabled={Boolean(dailyStockPage && !dailyStockPage.image)} />
          {canExport && (
            <>
              <Button type="button" variant="outline" size="sm" className={exportButtonClassName}
                disabled={Boolean(dailyStockPage && !dailyStockPage.image)}
                onClick={() => {
                  if (dailyStockPage?.image) exportDailyStockPdf(dailyStockPage.image);
                  else if (!dailyStockPage) exportTableToPdf(buildOptions());
                }}>
                <Download className="size-4" />
                PDF
              </Button>
              {dailyStockPage && (
                <Button type="button" variant="outline" size="sm" disabled={!dailyStockPage.image}
                  onClick={() => {
                    if (!dailyStockPage.image) return;
                    try {
                      exportDailyStockPng(dailyStockPage.image, dailyStockPage.pngFileName);
                    } catch {
                      toast.error("Could not export the Daily Stock PNG. Please try again.");
                    }
                  }}>
                  <Download className="size-4" />
                  Export PNG
                </Button>
              )}
              <Button type="button" variant="outline" size="sm" className={exportButtonClassName} onClick={() => exportTableToCsv(buildOptions())}>
                <FileSpreadsheet className="size-4" />
                CSV
              </Button>
            </>
          )}
        </div>
      </div>

      {dailyStockPage?.warning && (
        <p role="alert" className="border-b px-5 py-3 text-sm font-medium text-destructive print:hidden">
          {dailyStockPage.warning}
        </p>
      )}
      {dailyStockPage ? (
        <div className="hidden print:block">
          {dailyStockPage.image ? (
            <Image src={dailyStockPage.image} width={3508} height={2480} alt="Daily Stock"
              unoptimized loading="eager" className="daily-stock-print-image" />
          ) : (
            <p className="p-5">{dailyStockPage.warning ?? "Select products to prepare the Daily Stock page."}</p>
          )}
        </div>
      ) : <div className="print-only hidden px-5 pt-5 print:block">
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
      </div>}

      <div className={cn("min-w-0 p-3 sm:p-5", dailyStockPage && "print:hidden", bodyClassName)}>{children}</div>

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
