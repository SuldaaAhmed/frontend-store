import { z } from "zod";

import { MOVEMENT_STATUSES, STOCK_OUT_TYPES } from "@/lib/constants";

export const stockOutSchema = z
  .object({
    type: z.enum(STOCK_OUT_TYPES),
    items: z.array(z.object({
      productId: z.string().min(1, "Select a product"),
      quantity: z
        .number({ error: "Enter the quantity issued" })
        .int("Quantity must be a whole number")
        .min(1, "Quantity must be at least 1"),
      bonusEnabled: z.boolean().optional(),
      bonusQuantity: z.number().int().nonnegative().max(2147483647).optional(),
      bonusReason: z.string().trim().max(500).optional(),
    })).min(1),
    invoiceNumber: z.string().trim().max(60).optional(),
    salesId: z.string().optional(),
    customerId: z.string().optional(),
    customerName: z.string().trim().max(120, "Customer name must be at most 120 characters").optional(),
    sampleTakenBy: z.string().trim().max(120).optional(),
    samplePurpose: z.string().trim().max(500).optional(),
    invoiceOfficerId: z.string().optional(),
    deliveryStaffId: z.string().optional(),
    destination: z.string().trim().max(200, "Destination must be at most 200 characters").optional(),
    note: z.string().trim().max(500, "Note must be at most 500 characters").optional(),
    status: z.enum(MOVEMENT_STATUSES),
  })
  .superRefine((values, ctx) => {
    values.items.forEach((line, index) => {
      if (line.quantity + (line.bonusQuantity ?? 0) > 2147483647)
        ctx.addIssue({ code: "custom", path: ["items", index, "quantity"], message: "Total quantity exceeds limit" });
      if (line.bonusQuantity && !line.bonusReason?.trim())
        ctx.addIssue({ code: "custom", path: ["items", index, "bonusReason"], message: "Enter the bonus reason" });
    });
    const ids = new Set<string>();
    values.items.forEach(({ productId }, index) => {
      if (ids.has(productId)) {
        ctx.addIssue({ code: "custom", path: ["items", index, "productId"], message: "Product already selected" });
      }
      ids.add(productId);
    });
    if (values.type === "credit_sale" && !values.customerId) {
      ctx.addIssue({ code: "custom", path: ["customerId"], message: "Select the customer for this credit sale" });
    }
    if (values.type === "delivery") {
      if (!values.deliveryStaffId) {
        ctx.addIssue({ code: "custom", path: ["deliveryStaffId"], message: "Assign a delivery staff member" });
      }
      if (!values.destination?.trim()) {
        ctx.addIssue({ code: "custom", path: ["destination"], message: "Enter the delivery address" });
      }
    }
    if (values.type === "transfer_out" && !values.destination?.trim()) {
      ctx.addIssue({ code: "custom", path: ["destination"], message: "Enter the destination location" });
    }
    if (values.type === "sample" && !values.customerName?.trim()) {
      ctx.addIssue({ code: "custom", path: ["customerName"], message: "Enter who received the gift" });
    }
    if (values.type === "sample" && !values.sampleTakenBy) {
      ctx.addIssue({ code: "custom", path: ["sampleTakenBy"], message: "Enter who issued the gift" });
    }
    if (values.type === "sample" && !values.samplePurpose) {
      ctx.addIssue({ code: "custom", path: ["samplePurpose"], message: "Enter the purpose" });
    }
  });

export type StockOutFormSchema = z.infer<typeof stockOutSchema>;

export const stockOutDefaultValues: StockOutFormSchema = {
  type: "credit_sale",
  items: [{ productId: "", quantity: 1 }],
  customerId: undefined,
  customerName: "",
  deliveryStaffId: undefined,
  destination: "",
  note: "",
  status: "completed",
};
