"use client";

import { QUERY_STALE_TIME_LONG } from "@/lib/constants";
import { useApiMutation, useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { deliveriesService } from "@/services/deliveries.service";
import type { ID } from "@/types/common.types";
import type {
  CreateDeliveryStaffInput,
  DeliveryListParams,
  DeliveryStaffListParams,
  UpdateDeliveryStaffInput,
  UpdateDeliveryStatusInput,
} from "@/features/deliveries/types/delivery.types";

export const deliveryKeys = {
  all: ["deliveries"] as const,
  lists: () => ["deliveries", "list"] as const,
  list: (params: DeliveryListParams) => ["deliveries", "list", params] as const,
  details: () => ["deliveries", "detail"] as const,
  detail: (id: ID) => ["deliveries", "detail", id] as const,
  staff: {
    all: ["delivery-staff"] as const,
    lists: () => ["delivery-staff", "list"] as const,
    list: (params: DeliveryStaffListParams) => ["delivery-staff", "list", params] as const,
    details: () => ["delivery-staff", "detail"] as const,
    detail: (id: ID) => ["delivery-staff", "detail", id] as const,
    options: () => ["delivery-staff", "options"] as const,
  },
};

export function useDeliveries(params: DeliveryListParams, enabled = true) {
  return usePaginatedList(deliveryKeys.list(params), () => deliveriesService.list(params), enabled);
}

export function useDelivery(id?: ID | null) {
  return useApiQuery(deliveryKeys.detail(id ?? ""), () => deliveriesService.getById(id!), { enabled: Boolean(id) });
}

export function useDeliveryStaff(params: DeliveryStaffListParams, enabled = true) {
  return usePaginatedList(deliveryKeys.staff.list(params), () => deliveriesService.listStaff(params), enabled);
}

export function useDeliveryStaffMember(id?: ID | null) {
  return useApiQuery(deliveryKeys.staff.detail(id ?? ""), () => deliveriesService.getStaff(id!), {
    enabled: Boolean(id),
  });
}

/** Active delivery staff for selectors (cached aggressively). */
export function useDeliveryStaffOptions(onlyActive = true, enabled = true) {
  return useApiQuery(
    [...deliveryKeys.staff.options(), { onlyActive }] as const,
    async () => {
      const all = await deliveriesService.listAllStaff();
      return onlyActive ? all.filter((member) => member.status === "active") : all;
    },
    { enabled, staleTime: QUERY_STALE_TIME_LONG },
  );
}

export function useUpdateDeliveryStatus() {
  return useApiMutation<{ id: ID; input: UpdateDeliveryStatusInput }, unknown>({
    mutationFn: ({ id, input }) => deliveriesService.updateStatus(id, input),
    invalidate: [deliveryKeys.lists(), deliveryKeys.details(), ["customers"], ["stock-out"]],
    successMessage: (_data, vars) => `Delivery marked as ${vars.input.status.replace("_", " ")}`,
  });
}

export function useCreateDeliveryStaff() {
  return useApiMutation<CreateDeliveryStaffInput, unknown>({
    mutationFn: (input) => deliveriesService.createStaff(input),
    invalidate: [deliveryKeys.staff.lists(), deliveryKeys.staff.options()],
    successMessage: (staff) => `${(staff as { name?: string }).name ?? "Staff member"} added`,
  });
}

export function useUpdateDeliveryStaff() {
  return useApiMutation<{ id: ID; input: UpdateDeliveryStaffInput }, unknown>({
    mutationFn: ({ id, input }) => deliveriesService.updateStaff(id, input),
    invalidate: [deliveryKeys.staff.lists(), deliveryKeys.staff.details(), deliveryKeys.staff.options()],
    successMessage: "Delivery staff updated",
  });
}

export function useDeleteDeliveryStaff() {
  return useApiMutation<ID, void>({
    mutationFn: (id) => deliveriesService.removeStaff(id).then(() => undefined),
    invalidate: [deliveryKeys.staff.lists(), deliveryKeys.staff.details(), deliveryKeys.staff.options()],
    successMessage: "Delivery staff removed",
  });
}
