import { z } from "zod";

import { ENTITY_STATUSES, PRODUCT_UNITS } from "@/lib/constants";

/** Product create/edit form — exactly the fields allowed by the spec: name, category, unit, minimum stock, status. */
export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(120, "Product name must be at most 120 characters"),
  categoryId: z.string().min(1, "Select a category"),
  unit: z.enum(PRODUCT_UNITS),
  minStockLevel: z
    .number({ error: "Enter the minimum stock level" })
    .int("Minimum stock level must be a whole number")
    .min(0, "Minimum stock level cannot be negative"),
  status: z.enum(ENTITY_STATUSES),
});

export type ProductFormSchema = z.infer<typeof productSchema>;

export const productDefaultValues: ProductFormSchema = {
  name: "",
  categoryId: "",
  unit: "pcs",
  minStockLevel: 10,
  status: "active",
};
