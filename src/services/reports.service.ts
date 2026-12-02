import { apiClient, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ApiResponse } from "@/types/api.types";
import type { ReportType } from "@/lib/constants";
import type { ReportParams, ReportResult } from "@/features/reports/types/report.types";

export const reportsService = {
  async generate(type: ReportType, params?: ReportParams): Promise<ReportResult> {
    const response = await apiClient.get<ApiResponse<ReportResult>>(
      API_ENDPOINTS.REPORTS.GENERATE(type),
      { params },
    );
    return unwrap(response);
  },
};
