"use client";

import { QUERY_STALE_TIME_LONG } from "@/lib/constants";
import {
  useApiMutation,
  useApiQuery,
  usePaginatedList,
} from "@/hooks/use-api";
import { customersService } from "@/services/customers.service";
import type { ID } from "@/types/common.types";
import type {
  CreateCustomerInput,
  CustomerHistoryParams,
  CustomerListParams,
  CustomerQuantityParams,
  UpdateCustomerInput,
} from "@/features/customers/types/customer.types";

export const customerKeys = {
  all: ["customers"] as const,
  lists: () => ["customers", "list"] as const,
  list: (params: CustomerListParams) =>
    ["customers", "list", params] as const,
  details: () => ["customers", "detail"] as const,
  detail: (id: ID) => ["customers", "detail", id] as const,
  options: () => ["customers", "options"] as const,
  history: (id: ID, params: CustomerHistoryParams) =>
    ["customers", "history", id, params] as const,
  quantitySummary: (id: ID, params: CustomerQuantityParams) =>
    ["customers", "quantity-summary", id, params] as const,
};

export function useCustomers(
  params: CustomerListParams,
  enabled = true,
) {
  return usePaginatedList(
    customerKeys.list(params),
    () => customersService.list(params),
    enabled,
  );
}

export function useCustomer(id?: ID | null) {
  return useApiQuery(
    customerKeys.detail(id ?? ""),
    () => customersService.getById(id!),
    { enabled: Boolean(id) },
  );
}

/** Lightweight list for comboboxes (cached aggressively). */
export function useCustomerOptions(enabled = true) {
  return useApiQuery(
    customerKeys.options(),
    () => customersService.listAll(),
    {
      enabled,
      staleTime: QUERY_STALE_TIME_LONG,
    },
  );
}

export function useCustomerHistory(
  id: ID,
  params?: CustomerHistoryParams,
) {
  return useApiQuery(
    [
      ...customerKeys.history(id, params ?? {}),
      { page: params?.page ?? 1 },
    ] as const,
    () => customersService.history(id, params),
    { enabled: Boolean(id) },
  );
}

/** Customer quantity summary with optional date filtering. */
export function useCustomerQuantitySummary(
  id: ID,
  params: CustomerQuantityParams = {},
) {
  return useApiQuery(
    customerKeys.quantitySummary(id, params),
    () => customersService.quantitySummary(id, params),
    { enabled: Boolean(id) },
  );
}

export function useCreateCustomer() {
  return useApiMutation<CreateCustomerInput, unknown>({
    mutationFn: (input) => customersService.create(input),
    invalidate: [customerKeys.lists(), customerKeys.options()],
    successMessage: "Customer created successfully",
    showErrorToast: false,
  });
}

export function useUpdateCustomer() {
  return useApiMutation<
    { id: ID; input: UpdateCustomerInput },
    unknown
  >({
    mutationFn: ({ id, input }) =>
      customersService.update(id, input),
    invalidate: [
      customerKeys.lists(),
      customerKeys.options(),
      customerKeys.details(),
    ],
    successMessage: "Customer updated successfully",
  });
}

export function useDeleteCustomer() {
  return useApiMutation<ID, void>({
    mutationFn: (id) =>
      customersService.remove(id).then(() => undefined),
    invalidate: [
      customerKeys.lists(),
      customerKeys.options(),
      customerKeys.details(),
    ],
    successMessage: "Customer deleted",
  });
}