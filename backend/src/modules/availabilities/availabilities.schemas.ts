import { AvailabilityStatus } from "@prisma/client";
import { z } from "zod";

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "La date doit respecter le format AAAA-MM-JJ.")
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, "La date doit être une date réelle.");

const timeSchema = z
  .string()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "L'heure doit respecter le format HH:mm.");

const dateRange = z
  .object({
    from: dateSchema.optional(),
    to: dateSchema.optional(),
  })
  .refine(
    ({ from, to }) => from === undefined || to === undefined || from <= to,
    "La date de début doit précéder ou égaler la date de fin.",
  );

export const publicAvailabilityQuerySchema = dateRange.extend({
  psychologistId: z.string().cuid().optional(),
});

export const myAvailabilityQuerySchema = dateRange.extend({
  status: z.nativeEnum(AvailabilityStatus).optional(),
});

export const createAvailabilitySchema = z
  .object({
    date: dateSchema,
    startTime: timeSchema,
    endTime: timeSchema,
  })
  .refine(({ startTime, endTime }) => startTime < endTime, {
    path: ["endTime"],
    message: "L'heure de fin doit être après l'heure de début.",
  });

export const updateAvailabilitySchema = z
  .object({
    date: dateSchema.optional(),
    startTime: timeSchema.optional(),
    endTime: timeSchema.optional(),
  })
  .refine((input) => Object.keys(input).length > 0, {
    message: "Au moins un champ doit être fourni.",
  });

export type PublicAvailabilityQuery = z.infer<typeof publicAvailabilityQuerySchema>;
export type MyAvailabilityQuery = z.infer<typeof myAvailabilityQuerySchema>;
export type CreateAvailabilityInput = z.infer<typeof createAvailabilitySchema>;
export type UpdateAvailabilityInput = z.infer<typeof updateAvailabilitySchema>;
