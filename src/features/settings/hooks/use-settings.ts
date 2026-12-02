"use client";

import { useApiMutation, useApiQuery } from "@/hooks/use-api";
import { settingsService } from "@/services/settings.service";
import type {
  ChangePasswordInput,
  NotificationSettings,
  StoreSettings,
  UpdateProfileInput,
} from "@/features/settings/types/settings.types";

export const settingsKeys = {
  all: ["settings"] as const,
  store: () => ["settings", "store"] as const,
  profile: () => ["settings", "profile"] as const,
  notifications: () => ["settings", "notifications"] as const,
};

export function useStoreSettings(enabled = true) {
  return useApiQuery(settingsKeys.store(), () => settingsService.store(), { enabled });
}

export function useProfileSettings(enabled = true) {
  return useApiQuery(settingsKeys.profile(), () => settingsService.profile(), { enabled });
}

export function useNotificationSettings(enabled = true) {
  return useApiQuery(settingsKeys.notifications(), () => settingsService.notifications(), { enabled });
}

export function useUpdateStoreSettings() {
  return useApiMutation<Partial<StoreSettings>, unknown>({
    mutationFn: (input) => settingsService.updateStore(input),
    invalidate: [settingsKeys.store()],
    successMessage: "Store settings saved",
  });
}

export function useUpdateProfile() {
  return useApiMutation<UpdateProfileInput, unknown>({
    mutationFn: (input) => settingsService.updateProfile(input),
    invalidate: [settingsKeys.profile()],
    successMessage: "Profile updated",
  });
}

export function useChangePassword() {
  return useApiMutation<ChangePasswordInput, void>({
    mutationFn: (input) => settingsService.changePassword(input).then(() => undefined),
    successMessage: "Password changed",
  });
}

export function useUpdateNotificationSettings() {
  return useApiMutation<NotificationSettings, unknown>({
    mutationFn: (input) => settingsService.updateNotifications(input),
    invalidate: [settingsKeys.notifications()],
    successMessage: "Notification preferences saved",
  });
}
