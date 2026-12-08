import { z } from "zod";

const verificationIdParamsSchema = z.object({ id: z.string().cuid() });

export const verificationListQuerySchema = z.object({
  status: z.enum(["EN_ATTENTE", "VERIFIE", "REFUSE", "A_COMPLETER"]).default("EN_ATTENTE")
});

export { verificationIdParamsSchema };

export const verificationDecisionSchema = z
  .object({
    status: z.enum(["VERIFIE", "REFUSE", "A_COMPLETER"]),
    comment: z.string().trim().optional()
  })
  .superRefine((decision, context) => {
    if (decision.status !== "VERIFIE" && (decision.comment?.length ?? 0) < 5) {
      context.addIssue({
        code: "custom",
        path: ["comment"],
        message: "Un commentaire d’au moins 5 caractères est obligatoire."
      });
    }
  });

export type VerificationDecisionInput = z.infer<typeof verificationDecisionSchema>;
