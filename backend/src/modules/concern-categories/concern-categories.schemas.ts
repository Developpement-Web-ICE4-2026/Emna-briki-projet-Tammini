import { z } from "zod";
import { hasChanges, searchQuerySchema } from "../common.schemas";

const nameSchema = z.string().trim().min(1, "Le nom est obligatoire.");

export const categoryListQuerySchema = searchQuerySchema;

export const createCategorySchema = z.object({ name: nameSchema });

export const updateCategorySchema = createCategorySchema
  .partial()
  .refine(hasChanges, "Au moins un champ doit être fourni.");

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
