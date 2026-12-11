import { z } from "zod";

const pageSchema = z.string().regex(/^[1-9]\d*$/).default("1");
const limitSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .refine((value) => Number(value) <= 30, "La limite ne peut pas dépasser 30.")
  .default("10");

export const createReviewSchema = z.object({
  appointmentId: z.string().cuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(500).optional(),
});

export const reviewParamsSchema = z.object({
  id: z.string().cuid(),
});

export const reviewListQuerySchema = z.object({
  page: pageSchema,
  limit: limitSchema,
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type ReviewListQuery = z.infer<typeof reviewListQuerySchema>;
