import { AvailabilityPreference, Language } from "@prisma/client";
import { z } from "zod";

const dateOfBirthSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "La date doit respecter le format AAAA-MM-JJ.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "La date de naissance doit être une date réelle.");

const uniqueCuidArray = z
  .array(z.string().cuid())
  .refine((ids) => new Set(ids).size === ids.length, {
    message: "Les identifiants ne doivent pas être dupliqués.",
  });

export const matchingPreferencesInputSchema = z
  .object({
    age: z.number().int().min(0).max(120).optional(),
    dateOfBirth: dateOfBirthSchema.optional(),
    concernIds: uniqueCuidArray.min(1),
    preferredLanguage: z.nativeEnum(Language),
    city: z.string().trim().min(1).max(100),
    budgetMin: z.number().min(0).nullable(),
    budgetMax: z.number().min(0).nullable(),
    selectedAvailability: z
      .array(z.nativeEnum(AvailabilityPreference))
      .min(1)
      .refine((periods) => new Set(periods).size === periods.length, {
        message: "Les périodes ne doivent pas être dupliquées.",
      }),
  })
  .superRefine((preferences, context) => {
    const hasAge = preferences.age !== undefined;
    const hasDateOfBirth = preferences.dateOfBirth !== undefined;
    if (hasAge === hasDateOfBirth) {
      context.addIssue({
        code: "custom",
        path: ["age"],
        message: "Renseignez soit l'âge, soit la date de naissance.",
      });
    }

    if (
      preferences.budgetMin !== null &&
      preferences.budgetMax !== null &&
      preferences.budgetMin > preferences.budgetMax
    ) {
      context.addIssue({
        code: "custom",
        path: ["budgetMax"],
        message: "Le budget maximum doit être supérieur ou égal au minimum.",
      });
    }

    if (preferences.budgetMin === null && preferences.budgetMax === null) {
      context.addIssue({
        code: "custom",
        path: ["budgetMax"],
        message: "Renseignez au moins une borne de budget.",
      });
    }
  });

export const matchingAnswersSchema = z.preprocess(
  (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.keys(value).length === 0
      ? undefined
      : value,
  matchingPreferencesInputSchema.optional(),
);

export type MatchingPreferencesInput = z.infer<typeof matchingPreferencesInputSchema>;
