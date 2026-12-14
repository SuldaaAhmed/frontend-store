import { apiClient, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ApiResponse } from "@/types/api.types";
import type {
  ChangePasswordInput,
  NotificationSettings,
  ProfileSettings,
  StoreSettings,
  UpdateProfileInput,
} from "@/features/settings/types/settings.types";

export const settingsService = {
  async store(): Promise<StoreSettings> {
    return unwrap(await apiClient.get<ApiResponse<StoreSettings>>(API_ENDPOINTS.SETTINGS.STORE));
  },

  async updateStore(input: Partial<StoreSettings>): Promise<StoreSettings> {
    return unwrap(
      await apiClient.put<ApiResponse<StoreSettings>>(API_ENDPOINTS.SETTINGS.STORE, input),
    );
  },

  async profile(): Promise<ProfileSettings> {
    return unwrap(await apiClient.get<ApiResponse<ProfileSettings>>(API_ENDPOINTS.SETTINGS.PROFILE));
  },

  async updateProfile(input: UpdateProfileInput): Promise<ProfileSettings> {
    return unwrap(
      await apiClient.put<ApiResponse<ProfileSettings>>(API_ENDPOINTS.SETTINGS.PROFILE, input),
    );
  },

  async changePassword(input: ChangePasswordInput): Promise<void> {
    await apiClient.patch(API_ENDPOINTS.AUTH.PASSWORD, {
      currentPassword: input.currentPassword,
      newPassword: input.newPassword,
    });
  },

  async notifications(): Promise<NotificationSettings> {
    return unwrap(
      await apiClient.get<ApiResponse<NotificationSettings>>(API_ENDPOINTS.SETTINGS.NOTIFICATIONS),
    );
  },

  async updateNotifications(input: NotificationSettings): Promise<NotificationSettings> {
    return unwrap(
      await apiClient.patch<ApiResponse<NotificationSettings>>(API_ENDPOINTS.SETTINGS.NOTIFICATIONS, input),
    );
  },
};
