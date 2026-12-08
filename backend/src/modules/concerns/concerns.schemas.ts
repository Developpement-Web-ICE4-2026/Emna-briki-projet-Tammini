import { z } from "zod";

const nameSchema = z.string().trim().min(2).max(80);
const uniqueCuidArray = z
  .array(z.string().cuid())
  .refine((ids) => new Set(ids).size === ids.length, {
    message: "Les identifiants ne doivent pas être dupliqués."
  });

export const concernIdParamsSchema = z.object({ id: z.string().cuid() });

export const concernListQuerySchema = z.object({
  search: z.string().trim().optional(),
  categoryId: z.string().cuid().optional()
});

export const createConcernSchema = z.object({
  name: nameSchema,
  categoryId: z.string().cuid(),
  specialtyIds: uniqueCuidArray.optional()
});

export const updateConcernSchema = z
  .object({
    name: nameSchema.optional(),
    categoryId: z.string().cuid().optional(),
    specialtyIds: uniqueCuidArray.optional()
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "Au moins un champ doit être renseigné."
  });

export const replaceConcernSpecialtiesSchema = z.object({
  specialtyIds: uniqueCuidArray
});

export type ConcernListQuery = z.infer<typeof concernListQuerySchema>;
export type CreateConcernInput = z.infer<typeof createConcernSchema>;
export type UpdateConcernInput = z.infer<typeof updateConcernSchema>;
export type ReplaceConcernSpecialtiesInput = z.infer<
  typeof replaceConcernSpecialtiesSchema
>;
