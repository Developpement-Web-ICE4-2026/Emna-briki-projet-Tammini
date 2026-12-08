import { z } from "zod";

export const idParamsSchema = z.object({
  id: z.string().cuid("L'identifiant doit être un CUID valide."),
});

export const searchQuerySchema = z.object({
  search: z.string().trim().optional(),
});

export function hasChanges(value: object): boolean {
  return Object.keys(value).length > 0;
}
