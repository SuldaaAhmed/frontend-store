import { z } from "zod";

export const storeSettingsSchema = z.object({
  storeName: z.string().trim().min(2, "Store name must be at least 2 characters").max(80),
  tagline: z.string().trim().max(120).optional(),
  address: z.string().trim().max(200).optional(),
  phone: z.string().trim().max(30).optional(),
  email: z.email("Enter a valid email address"),
  website: z
    .string()
    .trim()
    .refine((value) => value === "" || /^https?:\/\/.+\..+/.test(value), "Enter a valid URL (https://…)")
    .optional(),
  currency: z.string().min(3, "Select a currency").max(3),
  timezone: z.string().min(1, "Select a timezone"),
  lowStockAlerts: z.boolean(),
  lowStockThreshold: z
    .number({ error: "Enter a threshold" })
    .int("Threshold must be a whole number")
    .min(0, "Threshold cannot be negative"),
  receiptFooter: z.string().trim().max(200).optional(),
  taxRate: z
    .number({ error: "Enter the tax rate" })
    .min(0, "Tax rate cannot be negative")
    .max(100, "Tax rate cannot exceed 100"),
  openingTime: z.string().trim().optional(),
  closingTime: z.string().trim().optional(),
});

export type StoreSettingsFormSchema = z.infer<typeof storeSettingsSchema>;

export const profileSettingsSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.email("Enter a valid email address"),
  phone: z.string().trim().max(30).optional(),
});

export type ProfileSettingsFormSchema = z.infer<typeof profileSettingsSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .regex(/[A-Za-z]/, "Password must contain a letter")
      .regex(/\d/, "Password must contain a number"),
    confirmPassword: z.string().min(1, "Confirm the new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type ChangePasswordFormSchema = z.infer<typeof changePasswordSchema>;

export const notificationSettingsSchema = z.object({
  lowStock: z.boolean(),
  outOfStock: z.boolean(),
  deliveries: z.boolean(),
  verifications: z.boolean(),
  reservations: z.boolean(),
  adjustments: z.boolean(),
  damagedProducts: z.boolean(),
  email: z.boolean(),
  push: z.boolean(),
  weeklyDigest: z.boolean(),
});

export type NotificationSettingsFormSchema = z.infer<typeof notificationSettingsSchema>;
