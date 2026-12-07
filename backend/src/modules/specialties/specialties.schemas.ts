import { z } from "zod";
import { hasChanges, searchQuerySchema } from "../common.schemas";

const nameSchema = z
  .string()
  .trim()
  .min(2, "Le nom doit contenir au moins 2 caractères.")
  .max(80, "Le nom ne peut pas dépasser 80 caractères.");

export const specialtyListQuerySchema = searchQuerySchema;

export const createSpecialtySchema = z.object({
  name: nameSchema,
  description: z
    .string()
    .max(500, "La description ne peut pas dépasser 500 caractères.")
    .nullable()
    .optional(),
});

export const updateSpecialtySchema = createSpecialtySchema
  .partial()
  .refine(hasChanges, "Au moins un champ doit être fourni.");

export type CreateSpecialtyInput = z.infer<typeof createSpecialtySchema>;
export type UpdateSpecialtyInput = z.infer<typeof updateSpecialtySchema>;
