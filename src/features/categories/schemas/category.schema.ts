import { z } from "zod";

import { ENTITY_STATUSES } from "@/lib/constants";

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be at most 60 characters"),
  status: z.enum(ENTITY_STATUSES),
});

export type CategoryFormSchema = z.infer<typeof categorySchema>;

export const categoryDefaultValues: CategoryFormSchema = {
  name: "",
  status: "active",
};
