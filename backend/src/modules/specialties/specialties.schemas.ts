import { z } from "zod";

const nameSchema = z.string().trim().min(2).max(80);
const descriptionSchema = z.string().trim().max(500).nullable().optional();

export const specialtyIdParamsSchema = z.object({ id: z.string().cuid() });

export const specialtyListQuerySchema = z.object({
  search: z.string().trim().optional()
});

export const createSpecialtySchema = z.object({
  name: nameSchema,
  description: descriptionSchema
});

export const updateSpecialtySchema = z
  .object({
    name: nameSchema.optional(),
    description: descriptionSchema
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "Au moins un champ doit être renseigné."
  });

export type SpecialtyListQuery = z.infer<typeof specialtyListQuerySchema>;
export type CreateSpecialtyInput = z.infer<typeof createSpecialtySchema>;
export type UpdateSpecialtyInput = z.infer<typeof updateSpecialtySchema>;
