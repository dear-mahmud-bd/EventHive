import { z } from "zod";

const MAX_INT = 2147483647;

export const createBookingSchema = z.object({
  event_id: z
    .number({ error: "event_id must be a number" })
    .int("Must be an integer")
    .min(1, "Must be at least 1")
    .max(MAX_INT, "Value is too large"),
  tickets_booked: z
    .number({ error: "tickets_booked must be a number" })
    .int("Must be an integer")
    .min(1, "Must be at least 1")
    .max(MAX_INT, "Value is too large"),
});

export const idParamSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, "Invalid id")
    .refine((v) => Number(v) >= 1 && Number(v) <= MAX_INT, "Invalid id"),
});

export type CreateBookingPayload = z.infer<typeof createBookingSchema>;