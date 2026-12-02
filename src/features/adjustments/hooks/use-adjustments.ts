"use client";

import { useApiMutation, useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { adjustmentsService } from "@/services/adjustments.service";
import type { ID } from "@/types/common.types";
import type {
  AdjustmentDecisionInput,
  AdjustmentListParams,
  CreateAdjustmentInput,
} from "@/features/adjustments/types/adjustment.types";

export const adjustmentKeys = {
  all: ["adjustments"] as const,
  lists: () => ["adjustments", "list"] as const,
  list: (params: AdjustmentListParams) => ["adjustments", "list", params] as const,
  details: () => ["adjustments", "detail"] as const,
  detail: (id: ID) => ["adjustments", "detail", id] as const,
};

const RELATED = [["inventory"], ["products"], ["dashboard"], ["notifications"], ["activity-logs"]] as const;

export function useAdjustments(params: AdjustmentListParams, enabled = true) {
  return usePaginatedList(adjustmentKeys.list(params), () => adjustmentsService.list(params), enabled);
}

export function useAdjustment(id?: ID | null) {
  return useApiQuery(adjustmentKeys.detail(id ?? ""), () => adjustmentsService.getById(id!), { enabled: Boolean(id) });
}

export function useCreateAdjustment() {
  return useApiMutation<CreateAdjustmentInput, unknown>({
    mutationFn: (input) => adjustmentsService.create(input),
    invalidate: [adjustmentKeys.lists(), ...RELATED],
    successMessage: "Adjustment requested",
  });
}

export function useApproveAdjustment() {
  return useApiMutation<{ id: ID; input?: AdjustmentDecisionInput }, unknown>({
    mutationFn: ({ id, input }) => adjustmentsService.approve(id, input),
    invalidate: [adjustmentKeys.lists(), adjustmentKeys.details(), ...RELATED],
    successMessage: "Adjustment approved — stock updated",
  });
}

export function useRejectAdjustment() {
  return useApiMutation<{ id: ID; input?: AdjustmentDecisionInput }, unknown>({
    mutationFn: ({ id, input }) => adjustmentsService.reject(id, input),
    invalidate: [adjustmentKeys.lists(), adjustmentKeys.details(), ...RELATED],
    successMessage: "Adjustment rejected",
  });
}

export function useDeleteAdjustment() {
  return useApiMutation<ID, void>({
    mutationFn: (id) => adjustmentsService.remove(id).then(() => undefined),
    invalidate: [adjustmentKeys.lists(), adjustmentKeys.details()],
    successMessage: "Adjustment deleted",
  });
}
