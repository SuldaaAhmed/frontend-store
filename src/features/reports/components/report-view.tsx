
"use client";

import * as React from "react";

import {
  REPORT_META,
  reportColumnsToExport,
  type ReportParams,
} from "@/features/reports/types/report.types";
import type { ReportType } from "@/lib/constants";
import { useReport } from "@/features/reports/hooks/use-reports";
import {
  ReportFilters,
  toReportParams,
  type ReportFiltersValue,
} from "@/features/reports/components/report-filters";
import { ReportHeader } from "@/features/reports/components/report-header";
import { ReportTable, reportCellText } from "@/features/reports/components/report-table";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/ui/pagination";
import { PERMISSIONS } from "@/lib/permissions";
import { useAuth } from "@/providers/auth-provider";
import { PdfPreview } from "@/components/shared/pdf-preview";
import { ErrorState } from "@/components/shared/error-state";

export interface ReportViewProps {
  type: ReportType;
}

/** Shared body for every `/reports/[type]` page. */
export function ReportView({ type }: ReportViewProps) {
  const meta = REPORT_META[type];
  const canExport = useAuth().hasPermission(PERMISSIONS.REPORT_EXPORT);

  const [filters, setFilters] = React.useState<ReportFiltersValue>({
    range: undefined,
    status: "all",
  });

  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(25);
  const [applied, setApplied] = React.useState<ReportParams>({});

  const { data, isLoading, error, refetch, isFetching } = useReport(
    type,
    applied,
    true,
  );

  // Normalize optional API fields before rendering.
  const report = data
    ? {
        ...data,
        period: data.period ?? {},
        columns: data.columns ?? [],
        rows: data.rows ?? [],
        summary: data.summary ?? [],
      }
    : undefined;

  const apply = () => {
    setPage(1);
    setApplied(toReportParams(filters));
  };

  const periodFrom = report?.period?.from;
  const periodTo = report?.period?.to;

  const periodLabel = !report
    ? "—"
    : periodFrom || periodTo
      ? `${periodFrom?.slice(0, 10) ?? "…"} → ${periodTo?.slice(0, 10) ?? "today"}`
      : "All time";

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title={`${meta.title} report`}
        description={meta.description}
        backHref="/reports"
        backLabel="All reports"
      />

      <PdfPreview
        printButtonClassName={type === "transfers" ? "border-transparent bg-[#475569] text-white hover:bg-slate-700 hover:text-white" : undefined}
        exportButtonClassName={type === "transfers" ? "border-transparent bg-[#16A34A] text-white hover:bg-green-700 hover:text-white" : undefined}
        title={report?.title ?? `${meta.title} Report`}
        subtitle={meta.description}
        fileName={`${type.replace(/_/g, "-")}-report`}
        meta={[
          { label: "Period", value: periodLabel },
          {
            label: "Generated",
            value: report
              ? new Date(report.generatedAt).toLocaleString()
              : "—",
          },
          {
            label: "Status filter",
            value: applied.status
              ? applied.status.replace(/_/g, " ")
              : "All",
          },
        ]}
        columns={
          report && canExport
            ? reportColumnsToExport(report.columns).map((column, index) => ({
                ...column,
                format: (value: unknown) =>
                  reportCellText(value, report.columns[index]?.format),
              }))
            : undefined
        }
        rows={report?.rows}
        summary={report?.summary}
        actions={
          <ReportFilters
            type={type}
            value={filters}
            onChange={setFilters}
            onApply={apply}
          />
        }
      >
        {error ? (
          <ErrorState
            error={error}
            onRetry={() => void refetch()}
          />
        ) : report ? (
          <div className="space-y-5">
            <ReportHeader
              report={report}
              onRefresh={() => void refetch()}
              isFetching={isFetching}
            />

            <ReportTable className="print:hidden"
              detailsHref={type === "transfers" ? row => `/stock-${row.direction === "Transfer In" ? "in" : "out"}/${encodeURIComponent(String(row.id))}` : undefined}
              columns={report.columns}
              rows={report.rows.slice((page - 1) * limit, page * limit)}
              isLoading={isLoading}
            />
            <ReportTable className="hidden print:block" columns={report.columns} rows={report.rows} />
            <div className="print:hidden">
              <Pagination
                page={page}
                totalPages={Math.max(1, Math.ceil(report.rows.length / limit))}
                total={report.rows.length}
                limit={limit}
                onPageChange={setPage}
                onLimitChange={(value) => { setLimit(value); setPage(1); }}
                itemName="rows"
              />
            </div>
          </div>
        ) : (
          <ReportTable
            columns={[]}
            rows={[]}
            isLoading
          />
        )}
      </PdfPreview>
    </div>
  );
}
