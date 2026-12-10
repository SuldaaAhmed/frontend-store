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
  sourceStoreName: z.string().trim().max(150),
  date: z.date().optional(),
  items: z.array(z.object({
    productId: z.string(),
    receivedQuantity: quantity.optional(),
    expectedQuantity: quantity.optional(),
    note,
  })).max(100),
}).superRefine((values, ctx) => {
  const required = (key: keyof typeof values, message: string) => {
    if (!values[key]) ctx.addIssue({ code: "custom", path: [key], message });
  };

  if (values.type === "transfer_in") {
    required("sourceStoreName", "Enter the source store");
    const products = new Set<string>();
    values.items.forEach((item, index) => {
      if (!item.productId || products.has(item.productId)) {
        ctx.addIssue({ code: "custom", path: ["items", index, "productId"], message: item.productId ? "Select a different product" : "Select a product" });
      }
      products.add(item.productId);
      if (item.expectedQuantity != null && !positiveQuantity(item.expectedQuantity)) {
        ctx.addIssue({ code: "custom", path: ["items", index, "expectedQuantity"], message: "Enter a positive whole number" });
      }
      if (!positiveQuantity(item.receivedQuantity)) {
        ctx.addIssue({ code: "custom", path: ["items", index, "receivedQuantity"], message: "Enter a positive whole number" });
      } else if (item.expectedQuantity != null && item.receivedQuantity! > item.expectedQuantity) {
        ctx.addIssue({ code: "custom", path: ["items", index, "receivedQuantity"], message: item.receivedQuantity ? "Received quantity cannot exceed expected quantity" : "Enter the received quantity" });
      }
    });
    return;
  }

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
