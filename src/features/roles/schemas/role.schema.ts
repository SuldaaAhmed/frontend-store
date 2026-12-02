import { z } from "zod";

export const roleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Role name must be at least 2 characters")
    .max(60, "Role name must be at most 60 characters"),
  description: z.string().trim().max(200, "Description must be at most 200 characters").optional(),
  permissions: z.array(z.string()),
});

export type RoleFormSchema = z.infer<typeof roleSchema>;

export const roleDefaultValues: RoleFormSchema = {
  name: "",
  description: "",
  permissions: [],
};

export const rolePermissionsSchema = z.object({
  permissions: z.array(z.string()).min(1, "Select at least one permission"),
});

export type RolePermissionsFormSchema = z.infer<typeof rolePermissionsSchema>;
