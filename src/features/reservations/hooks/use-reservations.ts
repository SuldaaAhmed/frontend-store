"use client";

import { useApiMutation, useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { reservationsService } from "@/services/reservations.service";
import type { ID } from "@/types/common.types";
import type {
  CreateReservationInput,
  ReservationDecisionInput,
  ReservationListParams,
} from "@/features/reservations/types/reservation.types";

export const reservationKeys = {
  all: ["reservations"] as const,
  lists: () => ["reservations", "list"] as const,
  list: (params: ReservationListParams) => ["reservations", "list", params] as const,
  details: () => ["reservations", "detail"] as const,
  detail: (id: ID) => ["reservations", "detail", id] as const,
};

const RELATED = [["inventory"], ["products"], ["dashboard"], ["notifications"], ["activity-logs"]] as const;

export function useReservations(params: ReservationListParams, enabled = true) {
  return usePaginatedList(reservationKeys.list(params), () => reservationsService.list(params), enabled);
}

export function useReservation(id?: ID | null) {
  return useApiQuery(reservationKeys.detail(id ?? ""), () => reservationsService.getById(id!), { enabled: Boolean(id) });
}

export function useCreateReservation() {
  return useApiMutation<CreateReservationInput, unknown>({
    mutationFn: (input) => reservationsService.create(input),
    invalidate: [reservationKeys.lists(), ...RELATED],
    successMessage: "Reservation requested",
  });
}

export type ReservationAction = "approve" | "reject" | "fulfill" | "cancel";

const ACTION_MESSAGES: Record<ReservationAction, string> = {
  approve: "Reservation approved",
  reject: "Reservation rejected",
  fulfill: "Reservation fulfilled — stock deducted",
  cancel: "Reservation cancelled",
};

export function useReservationAction(action: ReservationAction) {
  return useApiMutation<{ id: ID; input?: ReservationDecisionInput }, unknown>({
    mutationFn: ({ id, input }) => reservationsService[action](id, input),
    invalidate: [reservationKeys.lists(), reservationKeys.details(), ...RELATED],
    successMessage: ACTION_MESSAGES[action],
  });
}

export function useDeleteReservation() {
  return useApiMutation<ID, void>({
    mutationFn: (id) => reservationsService.remove(id).then(() => undefined),
    invalidate: [reservationKeys.lists(), reservationKeys.details()],
    successMessage: "Reservation deleted",
  });
}
