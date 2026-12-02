"use client";

import * as React from "react";

import { REPORT_META, reportColumnsToExport, type ReportParams } from "@/features/reports/types/report.types";
import type { ReportType } from "@/lib/constants";
import { useReport } from "@/features/reports/hooks/use-reports";
import { ReportFilters, toReportParams, type ReportFiltersValue } from "@/features/reports/components/report-filters";
import { ReportHeader } from "@/features/reports/components/report-header";
import { ReportTable, reportCellText } from "@/features/reports/components/report-table";
import { PageHeader } from "@/components/layout/page-header";
import { PdfPreview } from "@/components/shared/pdf-preview";
import { ErrorState } from "@/components/shared/error-state";

export interface ReportViewProps {
  type: ReportType;
}

/** Shared body for every `/reports/[type]` page. */
export function ReportView({ type }: ReportViewProps) {
  const meta = REPORT_META[type];
  const [filters, setFilters] = React.useState<ReportFiltersValue>({ range: undefined, status: "all" });
  const [applied, setApplied] = React.useState<ReportParams>({});

  const { data, isLoading, error, refetch, isFetching } = useReport(type, applied, true);

  const apply = () => setApplied(toReportParams(filters));

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader title={`${meta.title} report`} description={meta.description} backHref="/reports" backLabel="All reports" />

      <PdfPreview
        title={data?.title ?? `${meta.title} Report`}
        subtitle={meta.description}
        fileName={`${type.replace(/_/g, "-")}-report`}
        meta={[
          { label: "Period", value: data ? (data.period.from || data.period.to ? `${data.period.from?.slice(0, 10) ?? "…"} → ${data.period.to?.slice(0, 10) ?? "today"}` : "All time") : "—" },
          { label: "Generated", value: data ? new Date(data.generatedAt).toLocaleString() : "—" },
          { label: "Status filter", value: applied.status ? applied.status.replace(/_/g, " ") : "All" },
        ]}
        columns={data ? reportColumnsToExport(data.columns).map((column, index) => ({ ...column, format: (value: unknown) => reportCellText(value, data.columns[index]?.format) })) : undefined}
        rows={data?.rows}
        summary={data?.summary}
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
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : data ? (
          <div className="space-y-5">
            <ReportHeader report={data} onRefresh={() => void refetch()} isFetching={isFetching} />
            <ReportTable columns={data.columns} rows={data.rows} isLoading={isLoading} maxRows={200} />
          </div>
        ) : (
          <ReportTable columns={[]} rows={[]} isLoading />
        )}
      </PdfPreview>
    </div>
  );
}
