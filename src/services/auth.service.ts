import { apiClient } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type {
  AuthUser,
  ChangePasswordRequest,
  LoginRequest,
  LoginResponse,
  SessionMeResponse,
} from "@/types/api.types";
import type { UpdateProfileInput } from "@/features/auth/types/auth.types";

export const authService = {
  async login(input: LoginRequest): Promise<LoginResponse> {
    return apiClient.post<LoginResponse>(API_ENDPOINTS.AUTH.LOGIN, input);
  },

  async me(): Promise<AuthUser> {
    const response = await apiClient.get<SessionMeResponse>(API_ENDPOINTS.AUTH.ME);
    return response.user;
  },

  async logout(): Promise<void> {
    await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
  },

  async updateProfile(input: UpdateProfileInput): Promise<AuthUser> {
    await apiClient.put(API_ENDPOINTS.SETTINGS.PROFILE, input);
    return authService.me();
  },

  async changePassword(input: ChangePasswordRequest): Promise<void> {
    await apiClient.patch(API_ENDPOINTS.AUTH.PASSWORD, input);
  },
};
