"use client";

import { usePaginatedList } from "@/hooks/use-api";
import { activityLogsService } from "@/services/activity-logs.service";
import type { ActivityLogListParams } from "@/features/activity-logs/types/activity-log.types";

export const activityLogKeys = {
  all: ["activity-logs"] as const,
  lists: () => ["activity-logs", "list"] as const,
  list: (params: ActivityLogListParams) => ["activity-logs", "list", params] as const,
};

export function useActivityLogs(params: ActivityLogListParams, enabled = true) {
  return usePaginatedList(activityLogKeys.list(params), () => activityLogsService.list(params), enabled);
}
