import { z } from "zod";

import { MOVEMENT_STATUSES, STOCK_IN_TYPES } from "@/lib/constants";

export const stockInSchema = z
  .object({
    type: z.enum(STOCK_IN_TYPES),
    productId: z.string().min(1, "Select a product"),
    quantity: z
      .number({ error: "Enter the quantity received" })
      .int("Quantity must be a whole number")
      .min(1, "Quantity must be at least 1"),
    supplierName: z.string().trim().max(120, "Supplier name must be at most 120 characters").optional(),
    customerId: z.string().optional(),
    sourceLocation: z.string().trim().max(120, "Source location must be at most 120 characters").optional(),
    destinationLocation: z
      .string()
      .trim()
      .max(120, "Destination location must be at most 120 characters")
      .optional(),
    invoiceNumber: z.string().trim().max(60, "Invoice number must be at most 60 characters").optional(),
    note: z.string().trim().max(500, "Note must be at most 500 characters").optional(),
    status: z.enum(MOVEMENT_STATUSES),
  })
  .superRefine((values, ctx) => {
    if (values.type === "purchase" && !values.supplierName?.trim()) {
      ctx.addIssue({ code: "custom", path: ["supplierName"], message: "Enter the supplier name" });
    }
    if (values.type === "customer_return" && !values.customerId) {
      ctx.addIssue({ code: "custom", path: ["customerId"], message: "Select the customer returning the goods" });
    }
    if (values.type === "transfer_in" && !values.sourceLocation?.trim()) {
      ctx.addIssue({ code: "custom", path: ["sourceLocation"], message: "Enter the source location" });
    }
  });

export type StockInFormSchema = z.infer<typeof stockInSchema>;

export const stockInDefaultValues: StockInFormSchema = {
  type: "purchase",
  productId: "",
  quantity: 1,
  supplierName: "",
  customerId: undefined,
  sourceLocation: "",
  destinationLocation: "",
  invoiceNumber: "",
  note: "",
  status: "completed",
};
