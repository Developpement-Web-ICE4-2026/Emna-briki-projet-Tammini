import { z } from "zod";
import { hasChanges, searchQuerySchema } from "../common.schemas";

const nameSchema = z.string().trim().min(1, "Le nom est obligatoire.");

const specialtyIdsSchema = z
  .array(
    z.string().cuid("Chaque spécialité doit avoir un identifiant CUID valide."),
  )
  .refine(
    (ids) => new Set(ids).size === ids.length,
    "Les spécialités ne peuvent pas être répétées.",
  );

export const concernListQuerySchema = searchQuerySchema.extend({
  categoryId: z
    .string()
    .cuid("La catégorie doit avoir un identifiant CUID valide.")
    .optional(),
});

export const createConcernSchema = z.object({
  name: nameSchema,
  categoryId: z
    .string()
    .cuid("La catégorie doit avoir un identifiant CUID valide."),
  specialtyIds: specialtyIdsSchema.optional(),
});

export const updateConcernSchema = createConcernSchema
  .partial()
  .refine(hasChanges, "Au moins un champ doit être fourni.");

export const replaceConcernSpecialtiesSchema = z.object({
  specialtyIds: specialtyIdsSchema,
});

export type ConcernListQuery = z.infer<typeof concernListQuerySchema>;
export type CreateConcernInput = z.infer<typeof createConcernSchema>;
export type UpdateConcernInput = z.infer<typeof updateConcernSchema>;
export type ReplaceConcernSpecialtiesInput = z.infer<
  typeof replaceConcernSpecialtiesSchema
>;
