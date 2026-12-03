import { z } from "zod";

const MAX_INT = 2147483647;

export const createEventSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(1, "Title is required"),
  description: z
    .string({ error: "Description is required" })
    .trim()
    .min(1, "Description is required"),
  category: z
    .string({ error: "Category is required" })
    .trim()
    .min(1, "Category is required"),
  date: z
    .string({ error: "Date is required" })
    .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date"),
  location: z
    .string({ error: "Location is required" })
    .trim()
    .min(1, "Location is required"),
  total_seats: z
    .number({ error: "total_seats must be a number" })
    .int("Must be an integer")
    .min(1, "Must be greater than 0")
    .max(MAX_INT, "Value is too large"),
  price: z
    .number({ error: "price must be a number" })
    .min(0, "Must be 0 or greater")
    .max(99999999.99, "Value is too large"),
});

export const getEventsQuerySchema = z.object({
  search: z.string().optional(),
});

export const idParamSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, "Invalid id")
    .refine((v) => Number(v) >= 1 && Number(v) <= MAX_INT, "Invalid id"),
});

export const updateEventSchema = createEventSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export type UpdateEventPayload = z.infer<typeof updateEventSchema>;
export type CreateEventPayload = z.infer<typeof createEventSchema>;