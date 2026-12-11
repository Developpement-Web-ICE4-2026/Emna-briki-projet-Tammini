import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import {
  validate,
  validateParams,
} from "../../middlewares/validate.middleware";
import * as controller from "./favorites.controller";
import {
  createFavoriteSchema,
  favoriteParamsSchema,
} from "./favorites.schemas";

const router = Router();

/**
 * @openapi
 * /favorites:
 *   get:
 *     tags: [Favoris]
 *     summary: Lister mes psychologues favoris
 *     description: Retourne les profils favoris vérifiés associés à un compte actif. Les autres favoris sont masqués.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profils favoris au format des cartes psychologue.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/PsychologistFavoriteItem' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Réservé aux patients.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de la lecture des favoris.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get("/", authenticate, authorize(Role.PATIENT), controller.list);

/**
 * @openapi
 * /favorites:
 *   post:
 *     tags: [Favoris]
 *     summary: Ajouter un psychologue aux favoris
 *     description: Seuls les profils vérifiés associés à un compte actif peuvent être ajoutés.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateFavoriteInput' }
 *           example:
 *             psychologistId: clx8k2j0a0000abcd1234efgh
 *     responses:
 *       201:
 *         description: Favori créé.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Favorite' }
 *       400:
 *         description: Identifiant psychologue invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Réservé aux patients.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Psychologue inexistant, non vérifié ou compte inactif.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Ce psychologue figure déjà dans les favoris.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de l'ajout du favori.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.post(
  "/",
  authenticate,
  authorize(Role.PATIENT),
  validate(createFavoriteSchema),
  controller.add,
);

/**
 * @openapi
 * /favorites/{psychologistId}:
 *   delete:
 *     tags: [Favoris]
 *     summary: Retirer un psychologue des favoris
 *     description: Supprime uniquement le favori du patient authentifié pour ce profil.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: psychologistId
 *         required: true
 *         description: Identifiant CUID du profil psychologue.
 *         schema: { type: string, example: clx8k2j0a0000abcd1234efgh }
 *     responses:
 *       200:
 *         description: Favori supprimé.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [psychologistId, removed]
 *               properties:
 *                 psychologistId: { type: string }
 *                 removed: { type: boolean, example: true }
 *       400:
 *         description: Identifiant psychologue invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Réservé aux patients.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Ce favori n'existe pas pour le patient authentifié.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de la suppression du favori.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.delete(
  "/:psychologistId",
  authenticate,
  authorize(Role.PATIENT),
  validateParams(favoriteParamsSchema),
  controller.remove,
);

export default router;
