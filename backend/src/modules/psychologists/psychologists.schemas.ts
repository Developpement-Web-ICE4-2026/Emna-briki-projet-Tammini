import { z } from "zod";

const languageSchema = z.enum(["AR", "FR", "EN"]);
const numericQuerySchema = z
  .string()
  .regex(/^\d+(?:\.\d+)?$/)
  .refine((value) => Number.isFinite(Number(value)));
const positiveIntegerQuerySchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .refine((value) => Number.isSafeInteger(Number(value)));

function uniqueIds(value: string[]): boolean {
  return new Set(value).size === value.length;
}

export const psychologistIdParamsSchema = z.object({
  id: z.string().cuid()
});

export const psychologistListQuerySchema = z
  .object({
    city: z.string().trim().optional(),
    specialtyId: z.string().cuid().optional(),
    concernId: z.string().cuid().optional(),
    ageGroupId: z.string().cuid().optional(),
    language: languageSchema.optional(),
    priceMin: numericQuerySchema.optional(),
    priceMax: numericQuerySchema.optional(),
    minRating: z.enum(["1", "2", "3", "4", "5"]).optional(),
    search: z.string().trim().optional(),
    page: positiveIntegerQuerySchema.default("1"),
    limit: positiveIntegerQuerySchema.default("9"),
    sort: z.enum(["price_asc", "price_desc", "experience", "name"]).default("name")
  })
  .superRefine((query, context) => {
    if (Number(query.limit) > 30) {
      context.addIssue({
        code: "custom",
        path: ["limit"],
        message: "La limite ne peut pas dépasser 30."
      });
    }

    if (
      query.priceMin !== undefined &&
      query.priceMax !== undefined &&
      Number(query.priceMin) > Number(query.priceMax)
    ) {
      context.addIssue({
        code: "custom",
        path: ["priceMax"],
        message: "Le tarif maximum doit être supérieur ou égal au tarif minimum."
      });
    }
  });

const optionalText = z.string().trim().nullable().optional();
const uniqueIdArray = z.array(z.string().cuid()).refine(uniqueIds, {
  message: "Les identifiants ne doivent pas être dupliqués."
});

export const updatePsychologistProfileSchema = z
  .object({
    biography: z.string().trim().max(2000).nullable().optional(),
    photoUrl: z
      .string()
      .url()
      .refine((value) => /^https?:\/\//i.test(value))
      .nullable()
      .optional(),
    diplomas: optionalText,
    licenseNumber: optionalText,
    experienceYears: z.number().int().min(0).max(60).optional(),
    consultationPrice: z.number().min(20).max(500).nullable().optional(),
    city: optionalText,
    officeAddress: optionalText,
    languages: z.array(languageSchema).optional(),
    specialtyIds: uniqueIdArray.optional(),
    concernIds: uniqueIdArray.optional(),
    ageGroupIds: uniqueIdArray.optional()
  })
  .refine((profile) => Object.keys(profile).length > 0, {
    message: "Au moins un champ doit être renseigné."
  });

export type PsychologistListQuery = z.infer<typeof psychologistListQuerySchema>;
export type UpdatePsychologistProfileInput = z.infer<typeof updatePsychologistProfileSchema>;
