import { z } from "zod";

export const createFavoriteSchema = z.object({
  psychologistId: z.string().cuid(),
});

export const favoriteParamsSchema = z.object({
  psychologistId: z.string().cuid(),
});

export type CreateFavoriteInput = z.infer<typeof createFavoriteSchema>;
