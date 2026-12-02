import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateVerificationInput,
  UpdateVerificationInput,
  Verification,
  VerificationDecisionInput,
  VerificationListParams,
} from "@/features/verification/types/verification.types";

export const verificationService = {
  async list(params?: VerificationListParams): Promise<PaginatedResponse<Verification>> {
    const response = await apiClient.get<ApiListResponse<Verification>>(API_ENDPOINTS.VERIFICATION.LIST, {
      params,
    });
    return toPaginated(response);
  },

  async getById(id: ID): Promise<Verification> {
    return unwrap(
      await apiClient.get<ApiResponse<Verification>>(API_ENDPOINTS.VERIFICATION.DETAIL(id)),
    );
  },

  async create(input: CreateVerificationInput): Promise<Verification> {
    return unwrap(
      await apiClient.post<ApiResponse<Verification>>(API_ENDPOINTS.VERIFICATION.LIST, input),
    );
  },

  async update(id: ID, input: UpdateVerificationInput): Promise<Verification> {
    return unwrap(
      await apiClient.patch<ApiResponse<Verification>>(API_ENDPOINTS.VERIFICATION.DETAIL(id), input),
    );
  },

  async approve(id: ID, input?: VerificationDecisionInput): Promise<Verification> {
    return unwrap(
      await apiClient.post<ApiResponse<Verification>>(API_ENDPOINTS.VERIFICATION.APPROVE(id), input ?? {}),
    );
  },

  async reject(id: ID, input?: VerificationDecisionInput): Promise<Verification> {
    return unwrap(
      await apiClient.post<ApiResponse<Verification>>(API_ENDPOINTS.VERIFICATION.REJECT(id), input ?? {}),
    );
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.VERIFICATION.DETAIL(id));
  },
};
