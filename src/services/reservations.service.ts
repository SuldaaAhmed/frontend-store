import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateReservationInput,
  Reservation,
  ReservationDecisionInput,
  ReservationListParams,
  UpdateReservationInput,
} from "@/features/reservations/types/reservation.types";

export const reservationsService = {
  async list(params?: ReservationListParams): Promise<PaginatedResponse<Reservation>> {
    const response = await apiClient.get<ApiListResponse<Reservation>>(
      API_ENDPOINTS.RESERVATIONS.LIST,
      { params },
    );
    return toPaginated(response);
  },

  async getById(id: ID): Promise<Reservation> {
    return unwrap(
      await apiClient.get<ApiResponse<Reservation>>(API_ENDPOINTS.RESERVATIONS.DETAIL(id)),
    );
  },

  async create(input: CreateReservationInput): Promise<Reservation> {
    return unwrap(
      await apiClient.post<ApiResponse<Reservation>>(API_ENDPOINTS.RESERVATIONS.LIST, input),
    );
  },

  async update(id: ID, input: UpdateReservationInput): Promise<Reservation> {
    return unwrap(
      await apiClient.patch<ApiResponse<Reservation>>(API_ENDPOINTS.RESERVATIONS.DETAIL(id), input),
    );
  },

  async approve(id: ID, input?: ReservationDecisionInput): Promise<Reservation> {
    return unwrap(
      await apiClient.post<ApiResponse<Reservation>>(API_ENDPOINTS.RESERVATIONS.APPROVE(id), input ?? {}),
    );
  },

  async reject(id: ID, input?: ReservationDecisionInput): Promise<Reservation> {
    return unwrap(
      await apiClient.post<ApiResponse<Reservation>>(API_ENDPOINTS.RESERVATIONS.REJECT(id), input ?? {}),
    );
  },

  async fulfill(id: ID, input?: ReservationDecisionInput): Promise<Reservation> {
    return unwrap(
      await apiClient.post<ApiResponse<Reservation>>(API_ENDPOINTS.RESERVATIONS.FULFILL(id), input ?? {}),
    );
  },

  async cancel(id: ID, input?: ReservationDecisionInput): Promise<Reservation> {
    return unwrap(
      await apiClient.post<ApiResponse<Reservation>>(API_ENDPOINTS.RESERVATIONS.CANCEL(id), input ?? {}),
    );
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.RESERVATIONS.DETAIL(id));
  },
};
