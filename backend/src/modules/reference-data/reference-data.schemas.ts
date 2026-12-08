import { z } from "zod";

export const referenceSearchQuerySchema = z.object({
  search: z.string().trim().optional()
});

export const concernListQuerySchema = z.object({
  search: z.string().trim().optional(),
  categoryId: z.string().cuid().optional()
});

export type ReferenceSearchQuery = z.infer<typeof referenceSearchQuerySchema>;
export type ConcernListQuery = z.infer<typeof concernListQuerySchema>;
