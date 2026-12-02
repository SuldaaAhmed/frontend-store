import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  Adjustment,
  AdjustmentDecisionInput,
  AdjustmentListParams,
  CreateAdjustmentInput,
  UpdateAdjustmentInput,
} from "@/features/adjustments/types/adjustment.types";

export const adjustmentsService = {
  async list(params?: AdjustmentListParams): Promise<PaginatedResponse<Adjustment>> {
    const response = await apiClient.get<ApiListResponse<Adjustment>>(API_ENDPOINTS.ADJUSTMENTS.LIST, {
      params,
    });
    return toPaginated(response);
  },

  async getById(id: ID): Promise<Adjustment> {
    return unwrap(
      await apiClient.get<ApiResponse<Adjustment>>(API_ENDPOINTS.ADJUSTMENTS.DETAIL(id)),
    );
  },

  async create(input: CreateAdjustmentInput): Promise<Adjustment> {
    return unwrap(
      await apiClient.post<ApiResponse<Adjustment>>(API_ENDPOINTS.ADJUSTMENTS.LIST, input),
    );
  },

  async update(id: ID, input: UpdateAdjustmentInput): Promise<Adjustment> {
    return unwrap(
      await apiClient.patch<ApiResponse<Adjustment>>(API_ENDPOINTS.ADJUSTMENTS.DETAIL(id), input),
    );
  },

  async approve(id: ID, input?: AdjustmentDecisionInput): Promise<Adjustment> {
    return unwrap(
      await apiClient.post<ApiResponse<Adjustment>>(API_ENDPOINTS.ADJUSTMENTS.APPROVE(id), input ?? {}),
    );
  },

  async reject(id: ID, input?: AdjustmentDecisionInput): Promise<Adjustment> {
    return unwrap(
      await apiClient.post<ApiResponse<Adjustment>>(API_ENDPOINTS.ADJUSTMENTS.REJECT(id), input ?? {}),
    );
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.ADJUSTMENTS.DETAIL(id));
  },
};
