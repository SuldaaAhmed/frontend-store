import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateDeliveryStaffInput,
  Delivery,
  DeliveryListParams,
  DeliveryStaff,
  DeliveryStaffListParams,
  UpdateDeliveryStaffInput,
  UpdateDeliveryStatusInput,
} from "@/features/deliveries/types/delivery.types";

export const deliveriesService = {
  async list(params?: DeliveryListParams): Promise<PaginatedResponse<Delivery>> {
    const response = await apiClient.get<ApiListResponse<Delivery>>(API_ENDPOINTS.DELIVERIES.LIST, {
      params,
    });
    return toPaginated(response);
  },

  async getById(id: ID): Promise<Delivery> {
    return unwrap(await apiClient.get<ApiResponse<Delivery>>(API_ENDPOINTS.DELIVERIES.DETAIL(id)));
  },

  async updateStatus(id: ID, input: UpdateDeliveryStatusInput): Promise<Delivery> {
    return unwrap(
      await apiClient.patch<ApiResponse<Delivery>>(API_ENDPOINTS.DELIVERIES.STATUS(id), input),
    );
  },

  /* Delivery staff ------------------------------------------------------ */

  async listStaff(params?: DeliveryStaffListParams): Promise<PaginatedResponse<DeliveryStaff>> {
    const response = await apiClient.get<ApiListResponse<DeliveryStaff>>(
      API_ENDPOINTS.DELIVERIES.STAFF_LIST,
      { params },
    );
    return toPaginated(response);
  },

  async listAllStaff(): Promise<DeliveryStaff[]> {
    const response = await apiClient.get<ApiListResponse<DeliveryStaff>>(
      API_ENDPOINTS.DELIVERIES.STAFF_LIST,
      { params: { limit: 100, sortBy: "name", sortOrder: "asc" } },
    );
    return response.data;
  },

  async getStaff(id: ID): Promise<DeliveryStaff> {
    return unwrap(
      await apiClient.get<ApiResponse<DeliveryStaff>>(API_ENDPOINTS.DELIVERIES.STAFF_DETAIL(id)),
    );
  },

  async createStaff(input: CreateDeliveryStaffInput): Promise<DeliveryStaff> {
    return unwrap(
      await apiClient.post<ApiResponse<DeliveryStaff>>(API_ENDPOINTS.DELIVERIES.STAFF_LIST, input),
    );
  },

  async updateStaff(id: ID, input: UpdateDeliveryStaffInput): Promise<DeliveryStaff> {
    return unwrap(
      await apiClient.patch<ApiResponse<DeliveryStaff>>(API_ENDPOINTS.DELIVERIES.STAFF_DETAIL(id), input),
    );
  },

  async removeStaff(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.DELIVERIES.STAFF_DETAIL(id));
  },
};
