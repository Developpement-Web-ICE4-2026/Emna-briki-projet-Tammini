import { z } from "zod";

const ageSchema = z.number().int().min(0).max(120);
const nameSchema = z.string().trim().min(2).max(80);

export const ageGroupIdParamsSchema = z.object({ id: z.string().cuid() });

export const ageGroupListQuerySchema = z.object({
  search: z.string().trim().optional()
});

export const createAgeGroupSchema = z
  .object({
    name: nameSchema,
    minAge: ageSchema,
    maxAge: ageSchema.nullable().optional()
  })
  .superRefine((value, context) => {
    if (value.maxAge !== null && value.maxAge !== undefined && value.minAge > value.maxAge) {
      context.addIssue({
        code: "custom",
        path: ["maxAge"],
        message: "L'âge maximum doit être supérieur ou égal à l'âge minimum."
      });
    }
  });

export const updateAgeGroupSchema = z
  .object({
    name: nameSchema.optional(),
    minAge: ageSchema.optional(),
    maxAge: ageSchema.nullable().optional()
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "Au moins un champ doit être renseigné."
  })
  .superRefine((value, context) => {
    if (
      value.minAge !== undefined &&
      value.maxAge !== null &&
      value.maxAge !== undefined &&
      value.minAge > value.maxAge
    ) {
      context.addIssue({
        code: "custom",
        path: ["maxAge"],
        message: "L'âge maximum doit être supérieur ou égal à l'âge minimum."
      });
    }
  });

export type AgeGroupListQuery = z.infer<typeof ageGroupListQuerySchema>;
export type CreateAgeGroupInput = z.infer<typeof createAgeGroupSchema>;
export type UpdateAgeGroupInput = z.infer<typeof updateAgeGroupSchema>;
