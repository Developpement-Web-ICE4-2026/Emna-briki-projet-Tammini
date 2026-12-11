import { AppointmentStatus } from "@prisma/client";
import { z } from "zod";

const pageSchema = z.string().regex(/^[1-9]\d*$/).default("1");
const limitSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .refine((value) => Number(value) <= 30, "La limite ne peut pas dépasser 30.")
  .default("10");

export const createAppointmentSchema = z.object({
  availabilityId: z.string().cuid(),
});

export const appointmentListQuerySchema = z.object({
  status: z.nativeEnum(AppointmentStatus).optional(),
  scope: z.enum(["upcoming", "past"]).default("upcoming"),
  page: pageSchema,
  limit: limitSchema,
});

export const updateAppointmentStatusSchema = z.object({
  status: z.nativeEnum(AppointmentStatus),
});

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export type AppointmentListQuery = z.infer<typeof appointmentListQuerySchema>;
export type UpdateAppointmentStatusInput = z.infer<typeof updateAppointmentStatusSchema>;
