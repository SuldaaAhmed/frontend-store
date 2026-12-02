import { z } from "zod";

import { ADJUSTMENT_REASONS, ADJUSTMENT_TYPES } from "@/lib/constants";

export const adjustmentSchema = z.object({
  productId: z.string().min(1, "Select a product"),
  type: z.enum(ADJUSTMENT_TYPES),
  quantity: z
    .number({ error: "Enter the quantity" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1"),
  reason: z.enum(ADJUSTMENT_REASONS),
  note: z.string().trim().max(500, "Note must be at most 500 characters").optional(),
});

export type AdjustmentFormSchema = z.infer<typeof adjustmentSchema>;

export const adjustmentDefaultValues: AdjustmentFormSchema = {
  productId: "",
  type: "increase",
  quantity: 1,
  reason: "count_error",
  note: "",
};

export const adjustmentDecisionSchema = z.object({
  note: z.string().trim().max(500, "Note must be at most 500 characters").optional(),
});

export type AdjustmentDecisionFormSchema = z.infer<typeof adjustmentDecisionSchema>;
