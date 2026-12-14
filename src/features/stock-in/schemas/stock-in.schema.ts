import { z } from "zod";
import { STOCK_IN_TYPES } from "@/lib/constants";

const quantity = z.number();
const positiveQuantity = (value?: number) => value != null && Number.isInteger(value) && value >= 1 && value <= 2147483647;
const note = z.string().trim().max(500).optional();

export const stockInEditSchema = z.object({
  note,
  contactPerson: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(50).optional(),
  transferReference: z.string().trim().max(100).optional(),
});

export const stockInSchema = stockInEditSchema.extend({
  type: z.enum(STOCK_IN_TYPES),
  productId: z.string(),
  quantity: quantity.optional(),
  supplierName: z.string().trim().max(120),
  invoiceNumber: z.string().trim().max(60),
  customerId: z.string(),
  returnReason: z.string().trim().max(500),
  date: z.date().optional(),
}).superRefine((values, ctx) => {
  const required = (key: keyof typeof values, message: string) => {
    if (!values[key]) ctx.addIssue({ code: "custom", path: [key], message });
  };

  if (values.type === "transfer_in") return;

  required("productId", "Select a product");
  if (!positiveQuantity(values.quantity)) {
    ctx.addIssue({ code: "custom", path: ["quantity"], message: "Enter a positive whole number" });
  }
  if (values.type === "purchase") required("supplierName", "Enter the supplier name");
  if (values.type === "customer_return") {
    required("customerId", "Select the customer");
    required("returnReason", "Enter the return reason");
  }
});

export type StockInFormSchema = z.infer<typeof stockInSchema>;
export type StockInEditSchema = z.infer<typeof stockInEditSchema>;
