import { z } from "zod";

import { DELIVERY_STATUSES, ENTITY_STATUSES } from "@/lib/constants";

export const VEHICLE_TYPES = ["motorbike", "van", "truck", "car", "bicycle", "on_foot"] as const;

export const deliveryStaffSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be at most 80 characters"),
  phone: z
    .string()
    .trim()
    .min(6, "Enter a valid phone number")
    .max(30, "Phone must be at most 30 characters"),
  email: z
    .string()
    .trim()
    .refine((value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "Enter a valid email address")
    .optional(),
  vehicleType: z.enum(VEHICLE_TYPES).optional(),
  vehiclePlate: z.string().trim().max(20, "Plate must be at most 20 characters").optional(),
  status: z.enum(ENTITY_STATUSES),
});

export type DeliveryStaffFormSchema = z.infer<typeof deliveryStaffSchema>;

export const deliveryStaffDefaultValues: DeliveryStaffFormSchema = {
  name: "",
  phone: "",
  email: "",
  vehicleType: undefined,
  vehiclePlate: "",
  status: "active",
};

export const deliveryStatusSchema = z.object({
  status: z.enum(DELIVERY_STATUSES),
  note: z.string().trim().max(500, "Note must be at most 500 characters").optional(),
});

export type DeliveryStatusFormSchema = z.infer<typeof deliveryStatusSchema>;
