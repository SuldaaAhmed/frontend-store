"use client";

import { useApiQuery } from "@/hooks/use-api";
import { reportsService } from "@/services/reports.service";
import type { ReportParams } from "@/features/reports/types/report.types";
import type { ReportType } from "@/lib/constants";

export const reportKeys = {
  all: ["reports"] as const,
  result: (type: ReportType, params: ReportParams) => ["reports", type, params] as const,
};

export function useReport(type: ReportType, params: ReportParams, enabled = true) {
  return useApiQuery(reportKeys.result(type, params), () => reportsService.generate(type, params), {
    enabled,
    staleTime: 60_000,
  });
}
