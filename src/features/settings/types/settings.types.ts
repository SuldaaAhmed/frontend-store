export interface StoreSettings {
  storeName: string;
  tagline?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  currency: string;
  timezone?: string;
  lowStockAlerts: boolean;
  lowStockThreshold: number;
  receiptFooter?: string;
  taxRate: number;
  openingTime?: string;
  closingTime?: string;
  logoUrl?: string | null;
}

export interface ProfileSettings {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  avatarUrl?: string | null;
  role: string;
  lastLoginAt?: string | null;
  createdAt: string;
}

export interface NotificationSettings {
  lowStock: boolean;
  outOfStock: boolean;
  deliveries: boolean;
  verifications: boolean;
  reservations: boolean;
  adjustments: boolean;
  damagedProducts: boolean;
  email: boolean;
  push: boolean;
  weeklyDigest: boolean;
}

export type UpdateProfileInput = Partial<Pick<ProfileSettings, "name" | "email" | "phone" | "avatarUrl">>;

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export type StoreSettingsFormValues = StoreSettings;
export type ProfileSettingsFormValues = UpdateProfileInput;
export type NotificationSettingsFormValues = NotificationSettings;

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: "StockFlow Store",
  tagline: "Everything your store needs, in stock.",
  address: "18 Riverside Drive, Nairobi",
  phone: "+254 700 000 000",
  email: "hello@stockflow.io",
  website: "https://stockflow.io",
  currency: "USD",
  timezone: "Africa/Nairobi",
  lowStockAlerts: true,
  lowStockThreshold: 10,
  receiptFooter: "Thank you for shopping with us!",
  taxRate: 16,
  openingTime: "08:00",
  closingTime: "20:00",
  logoUrl: null,
};

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  lowStock: true,
  outOfStock: true,
  deliveries: true,
  verifications: true,
  reservations: false,
  adjustments: true,
  damagedProducts: true,
  email: true,
  push: false,
  weeklyDigest: true,
};

export const TIMEZONES = [
  "Africa/Nairobi",
  "Africa/Mogadishu",
  "Africa/Addis_Ababa",
  "Africa/Djibouti",
  "Africa/Cairo",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Karachi",
  "America/New_York",
  "America/Los_Angeles",
  "UTC",
] as const;
