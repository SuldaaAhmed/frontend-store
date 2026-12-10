import { z } from "zod";

import { ENTITY_STATUSES } from "@/lib/constants";

const optionalEmail = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email must be at most 254 characters")
  .refine((value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "Enter a valid email address")
  .optional();

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(120, "Name must be at most 120 characters"),
  type: z.enum(["individual", "business"]),
  email: optionalEmail,
  phone: z
    .string()
    .trim()
    .min(1, "Phone is required")
    .max(30, "Phone must be at most 30 characters"),
  address: z.string().trim().max(200, "Address must be at most 200 characters").optional(),
  city: z.string().trim().max(80, "City must be at most 80 characters").optional(),
  status: z.enum(ENTITY_STATUSES),
  notes: z.string().trim().max(500, "Notes must be at most 500 characters").optional(),
});

export type CustomerFormSchema = z.infer<typeof customerSchema>;

export const customerDefaultValues: CustomerFormSchema = {
  name: "",
  type: "individual",
  email: "",
  phone: "",
  address: "",
  city: "",
  status: "active",
  notes: "",
};
