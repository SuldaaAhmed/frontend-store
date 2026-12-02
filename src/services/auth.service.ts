import { apiClient, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type {
  ApiResponse,
  AuthUser,
  ChangePasswordRequest,
  LoginRequest,
  LoginResponse,
} from "@/types/api.types";
import type { UpdateProfileInput } from "@/features/auth/types/auth.types";

export const authService = {
  async login(input: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<ApiResponse<LoginResponse>>(API_ENDPOINTS.AUTH.LOGIN, input);
    return unwrap(response);
  },

  async me(): Promise<AuthUser> {
    const response = await apiClient.get<ApiResponse<AuthUser>>(API_ENDPOINTS.AUTH.ME);
    return unwrap(response);
  },

  async logout(): Promise<void> {
    await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
  },

  async updateProfile(input: UpdateProfileInput): Promise<AuthUser> {
    const response = await apiClient.put<ApiResponse<AuthUser>>(API_ENDPOINTS.AUTH.PROFILE, input);
    return unwrap(response);
  },

  async changePassword(input: ChangePasswordRequest): Promise<void> {
    await apiClient.put(API_ENDPOINTS.AUTH.PASSWORD, input);
  },
};
