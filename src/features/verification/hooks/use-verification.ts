"use client";

import { useApiMutation, useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { verificationService } from "@/services/verification.service";
import type { ID } from "@/types/common.types";
import type {
  CreateVerificationInput,
  VerificationDecisionInput,
  VerificationListParams,
} from "@/features/verification/types/verification.types";

export const verificationKeys = {
  all: ["verification"] as const,
  lists: () => ["verification", "list"] as const,
  list: (params: VerificationListParams) => ["verification", "list", params] as const,
  details: () => ["verification", "detail"] as const,
  detail: (id: ID) => ["verification", "detail", id] as const,
};

export function useVerifications(params: VerificationListParams, enabled = true) {
  return usePaginatedList(verificationKeys.list(params), () => verificationService.list(params), enabled);
}

export function useVerification(id?: ID | null) {
  return useApiQuery(verificationKeys.detail(id ?? ""), () => verificationService.getById(id!), {
    enabled: Boolean(id),
  });
}

export function useCreateVerification() {
  return useApiMutation<CreateVerificationInput, unknown>({
    mutationFn: (input) => verificationService.create(input),
    invalidate: [verificationKeys.lists()],
    successMessage: "Verification requested",
  });
}

export function useApproveVerification() {
  return useApiMutation<{ id: ID; input?: VerificationDecisionInput }, unknown>({
    mutationFn: ({ id, input }) => verificationService.approve(id, input),
    invalidate: [verificationKeys.lists(), verificationKeys.details(), ["dashboard"], ["activity-logs"], ["notifications"]],
    successMessage: "Verification approved",
  });
}

export function useRejectVerification() {
  return useApiMutation<{ id: ID; input?: VerificationDecisionInput }, unknown>({
    mutationFn: ({ id, input }) => verificationService.reject(id, input),
    invalidate: [verificationKeys.lists(), verificationKeys.details(), ["dashboard"], ["activity-logs"], ["notifications"]],
    successMessage: "Verification rejected",
  });
}

export function useDeleteVerification() {
  return useApiMutation<ID, void>({
    mutationFn: (id) => verificationService.remove(id).then(() => undefined),
    invalidate: [verificationKeys.lists(), verificationKeys.details()],
    successMessage: "Verification deleted",
  });
}
