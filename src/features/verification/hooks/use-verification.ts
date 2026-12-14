"use client";

import { useApiMutation, useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { verificationService } from "@/services/verification.service";
import type { ID } from "@/types/common.types";
import type {
  CreateVerificationInput,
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
    successMessage: "Draft count saved",
  });
}

export function useApproveVerification() {
  return useApiMutation<{ id: ID }, unknown>({
    mutationFn: ({ id }) => verificationService.approve(id),
    invalidate: [verificationKeys.lists(), verificationKeys.details(), ["inventory"], ["products"], ["reservations"], ["transfers"], ["dashboard"], ["activity-logs"], ["notifications"]],
    successMessage: "Verification approved",
  });
}

export function useReviewVerification() {
  return useApiMutation<{ id: ID }, unknown>({
    mutationFn: ({ id }) => verificationService.review(id),
    invalidate: [verificationKeys.lists(), verificationKeys.details(), ["dashboard"], ["activity-logs"], ["notifications"]],
    successMessage: "Count reviewed. Inventory unchanged.",
  });
}

