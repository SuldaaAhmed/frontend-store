import { z } from "zod";

import { USER_STATUSES } from "@/lib/constants";

const baseUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name must be at most 80 characters"),
  username: z.string().trim().min(1, "Enter a username").max(50)
    .regex(/^[A-Za-z0-9_.-]+$/, "Use letters, numbers, dots, underscores or hyphens"),
  email: z.string().trim().max(255).pipe(z.email("Enter a valid email address").or(z.literal(""))),
  phone: z.string().trim().max(30, "Phone must be at most 30 characters").optional(),
  roleId: z.string().min(1, "Select a role"),
  status: z.enum(USER_STATUSES),
});

export const createUserSchema = baseUserSchema.extend({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Za-z]/, "Password must contain a letter")
    .regex(/\d/, "Password must contain a number")
    .refine((password) => new TextEncoder().encode(password).length <= 72, "Password must be at most 72 bytes"),
});

export const updateUserSchema = baseUserSchema.extend({
  password: z
    .string()
    .pipe(z.literal("").or(createUserSchema.shape.password)),
});

export type CreateUserFormSchema = z.infer<typeof createUserSchema>;
export type UpdateUserFormSchema = z.infer<typeof updateUserSchema>;

export const userDefaultValues: Omit<CreateUserFormSchema, "password"> & { password: string } = {
  name: "",
  email: "",
  username: "",
  phone: "",
  roleId: "",
  status: "active",
  password: "",
};
