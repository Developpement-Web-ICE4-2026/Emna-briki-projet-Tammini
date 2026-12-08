import { z } from "zod";

const nameSchema = z.string().trim().min(2).max(80);

export const concernCategoryIdParamsSchema = z.object({ id: z.string().cuid() });

export const concernCategoryListQuerySchema = z.object({
  search: z.string().trim().optional()
});

export const createConcernCategorySchema = z.object({ name: nameSchema });

export const updateConcernCategorySchema = z
  .object({ name: nameSchema.optional() })
  .refine((value) => Object.keys(value).length > 0, {
    message: "Au moins un champ doit être renseigné."
  });

export type ConcernCategoryListQuery = z.infer<typeof concernCategoryListQuerySchema>;
export type CreateConcernCategoryInput = z.infer<typeof createConcernCategorySchema>;
export type UpdateConcernCategoryInput = z.infer<typeof updateConcernCategorySchema>;
