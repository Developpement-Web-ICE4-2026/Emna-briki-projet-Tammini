import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import * as controller from "./matching.controller";
import {
  matchingAnswersSchema,
  matchingPreferencesInputSchema,
} from "./matching.schemas";

const router = Router();

/**
 * @openapi
 * /matching/preferences:
 *   get:
 *     tags: [Matching]
 *     summary: Consulter ses préférences de matching
 *     description: Retourne uniquement les réponses du patient authentifié. Les préférences sont privées et ne sont jamais exposées aux autres rôles.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Préférences du patient.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/MatchingPreferences' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Cette ressource est réservée aux patients.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Aucune préférence n'a encore été enregistrée.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get(
  "/preferences",
  authenticate,
  authorize(Role.PATIENT),
  controller.getPreferences,
);

/**
 * @openapi
 * /matching/preferences:
 *   put:
 *     tags: [Matching]
 *     summary: Enregistrer ses préférences de matching
 *     description: Crée ou remplace les réponses du patient authentifié. Fournir soit age, soit dateOfBirth; une date de naissance n'est pas conservée, seul l'âge calculé est enregistré.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/MatchingPreferencesInput' }
 *           example:
 *             age: 28
 *             concernIds: [clx8k2j0a0000abcd1234efgh]
 *             preferredLanguage: FR
 *             city: Tunis
 *             budgetMin: 50
 *             budgetMax: 80
 *             selectedAvailability: [MORNING]
 *     responses:
 *       200:
 *         description: Préférences enregistrées.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/MatchingPreferences' }
 *       400:
 *         description: Réponses ou bornes budgétaires invalides.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Cette ressource est réservée aux patients.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Un ou plusieurs mots-clés sont introuvables.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.put(
  "/preferences",
  authenticate,
  authorize(Role.PATIENT),
  validate(matchingPreferencesInputSchema),
  controller.savePreferences,
);

/**
 * @openapi
 * /matching:
 *   post:
 *     tags: [Matching]
 *     summary: Obtenir des recommandations personnalisées
 *     description: Calcule les compatibilités uniquement côté serveur. Si le corps est omis, les préférences enregistrées du patient sont utilisées; sinon les réponses sont évaluées sans être enregistrées. La disponibilité filtre le classement; si aucun profil ne satisfait ce filtre, le classement non filtré est retourné avec availabilityFilterApplied=false.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/MatchingPreferencesInput' }
 *           example:
 *             age: 28
 *             concernIds: [clx8k2j0a0000abcd1234efgh]
 *             preferredLanguage: FR
 *             city: Tunis
 *             budgetMin: 50
 *             budgetMax: 80
 *             selectedAvailability: [MORNING]
 *     responses:
 *       200:
 *         description: Profils les plus compatibles, limités aux 20 premiers résultats.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/MatchingResponse' }
 *       400:
 *         description: Réponses fournies invalides.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Cette ressource est réservée aux patients.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Préférences enregistrées absentes ou mot-clé introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.post(
  "/",
  authenticate,
  authorize(Role.PATIENT),
  validate(matchingAnswersSchema),
  controller.match,
);

export default router;
