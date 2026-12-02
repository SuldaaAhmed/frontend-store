import { z } from "zod";

import { addDays } from "date-fns";

import { DEFAULT_RESERVATION_DAYS } from "@/lib/constants";

export const reservationSchema = z.object({
  productId: z.string().min(1, "Select a product"),
  customerId: z.string().min(1, "Select a customer"),
  quantity: z
    .number({ error: "Enter the quantity to reserve" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1"),
  expiresAt: z.date({ error: "Choose an expiry date" }),
  note: z.string().trim().max(500, "Note must be at most 500 characters").optional(),
});

export type ReservationFormSchema = z.infer<typeof reservationSchema>;

export const reservationDefaultValues: ReservationFormSchema = {
  productId: "",
  customerId: "",
  quantity: 1,
  expiresAt: addDays(new Date(), DEFAULT_RESERVATION_DAYS),
  note: "",
};

export const reservationDecisionSchema = z.object({
  note: z.string().trim().max(500, "Note must be at most 500 characters").optional(),
});

export type ReservationDecisionFormSchema = z.infer<typeof reservationDecisionSchema>;
