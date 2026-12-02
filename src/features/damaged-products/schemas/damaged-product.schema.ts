import { z } from "zod";

import { DAMAGED_CAUSES, DISPOSAL_METHODS } from "@/lib/constants";

export const damagedProductSchema = z.object({
  productId: z.string().min(1, "Select a product"),
  quantity: z
    .number({ error: "Enter the damaged quantity" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1"),
  cause: z.enum(DAMAGED_CAUSES),
  location: z.string().trim().max(120, "Location must be at most 120 characters").optional(),
  note: z.string().trim().max(500, "Note must be at most 500 characters").optional(),
});

export type DamagedProductFormSchema = z.infer<typeof damagedProductSchema>;

export const damagedProductDefaultValues: DamagedProductFormSchema = {
  productId: "",
  quantity: 1,
  cause: "broken",
  location: "",
  note: "",
};

export const damagedProductDecisionSchema = z.object({
  note: z.string().trim().max(500, "Note must be at most 500 characters").optional(),
  disposalMethod: z.enum(DISPOSAL_METHODS).optional(),
});

export type DamagedProductDecisionFormSchema = z.infer<typeof damagedProductDecisionSchema>;
