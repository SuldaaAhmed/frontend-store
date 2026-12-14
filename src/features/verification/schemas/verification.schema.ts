import { z } from "zod";

export const verificationItemSchema = z.object({
  productId: z.string().min(1, "Choose a product"),
  physicalQuantity: z.number({ error: "Enter a physical count" }).int().min(0).max(2147483647),
  note: z.string().trim().max(500).optional(),
});
export const verificationSchema = z.object({
  items: z.array(verificationItemSchema).min(1).superRefine((items, ctx) => {
    const seen = new Set<string>();
    items.forEach(({ productId }, index) => {
      if (seen.has(productId)) ctx.addIssue({ code: "custom", path: [index, "productId"], message: "Count each product once" });
      seen.add(productId);
    });
  }),
  note: z.string().trim().max(500).optional(),
});
export type VerificationFormSchema = z.infer<typeof verificationSchema>;
export const verificationDecisionSchema = z.object({
  note: z.string().trim().max(500, "Note must be at most 500 characters").optional(),
});

export type VerificationDecisionFormSchema = z.infer<typeof verificationDecisionSchema>;
