import { z } from "zod";

import { VERIFICATION_TYPES } from "@/lib/constants";

export const verificationItemSchema = z.object({
  productName: z.string().trim().min(1, "Product name is required"),
  expectedQuantity: z
    .number({ error: "Enter the expected quantity" })
    .int("Expected quantity must be a whole number")
    .min(1, "Expected quantity must be at least 1"),
  receivedQuantity: z
    .number({ error: "Enter the received quantity" })
    .int("Received quantity must be a whole number")
    .min(0, "Received quantity cannot be negative")
    .nullable()
    .optional(),
  note: z.string().trim().max(200).optional(),
});

export const verificationSchema = z.object({
  type: z.enum(VERIFICATION_TYPES),
  relatedRecordId: z.string().optional(),
  relatedReference: z.string().trim().max(60, "Reference must be at most 60 characters").optional(),
  items: z.array(verificationItemSchema).min(1, "Add at least one item to verify"),
  note: z.string().trim().max(500, "Note must be at most 500 characters").optional(),
});

export type VerificationFormSchema = z.infer<typeof verificationSchema>;
export type VerificationItemFormSchema = z.infer<typeof verificationItemSchema>;

export const verificationDefaultValues: VerificationFormSchema = {
  type: "stock_in",
  relatedRecordId: undefined,
  relatedReference: "",
  items: [{ productName: "", expectedQuantity: 1, receivedQuantity: null, note: "" }],
  note: "",
};

export const verificationDecisionSchema = z.object({
  note: z.string().trim().max(500, "Note must be at most 500 characters").optional(),
});

export type VerificationDecisionFormSchema = z.infer<typeof verificationDecisionSchema>;
