import { z } from "zod";
import { hasChanges, searchQuerySchema } from "../common.schemas";

const nameSchema = z.string().trim().min(1, "Le nom est obligatoire.");

const minAgeSchema = z.number().int().min(0).max(120);
const maxAgeSchema = z.number().int().min(0).max(120).nullable();

export const ageGroupListQuerySchema = searchQuerySchema;

export const createAgeGroupSchema = z
  .object({
    name: nameSchema,
    minAge: minAgeSchema,
    maxAge: maxAgeSchema.optional(),
  })
  .refine(
    ({ minAge, maxAge }) => maxAge == null || minAge <= maxAge,
    "L'âge minimum doit être inférieur ou égal à l'âge maximum.",
  );

export const updateAgeGroupSchema = z
  .object({
    name: nameSchema.optional(),
    minAge: minAgeSchema.optional(),
    maxAge: maxAgeSchema.optional(),
  })
  .refine(hasChanges, "Au moins un champ doit être fourni.")
  .refine(
    ({ minAge, maxAge }) =>
      minAge === undefined ||
      maxAge === undefined ||
      maxAge === null ||
      minAge <= maxAge,
    "L'âge minimum doit être inférieur ou égal à l'âge maximum.",
  );

export type CreateAgeGroupInput = z.infer<typeof createAgeGroupSchema>;
export type UpdateAgeGroupInput = z.infer<typeof updateAgeGroupSchema>;
