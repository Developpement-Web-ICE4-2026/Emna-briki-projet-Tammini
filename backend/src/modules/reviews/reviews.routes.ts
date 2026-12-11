import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import {
  validate,
  validateParams,
  validateQuery,
} from "../../middlewares/validate.middleware";
import * as controller from "./reviews.controller";
import {
  createReviewSchema,
  reviewListQuerySchema,
  reviewParamsSchema,
} from "./reviews.schemas";

const router = Router();

/**
 * @openapi
 * /reviews:
 *   post:
 *     tags: [Reviews]
 *     summary: Publier un avis après un rendez-vous terminé
 *     description: Le patient et le psychologue sont déduits du rendez-vous; un seul avis est autorisé par rendez-vous.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateReviewInput' }
 *           example:
 *             appointmentId: clx8k2j0a0000abcd1234efgh
 *             rating: 5
 *             comment: Une expérience très positive.
 *     responses:
 *       201:
 *         description: Avis publié.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Review' }
 *       400:
 *         description: Identifiant ou contenu invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Le rendez-vous appartient à un autre patient ou le compte n'est pas patient.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Rendez-vous introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Le rendez-vous n'est pas terminé ou un avis existe déjà.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de la publication.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.post(
  "/",
  authenticate,
  authorize(Role.PATIENT),
  validate(createReviewSchema),
  controller.create,
);

/**
 * @openapi
 * /reviews/mine:
 *   get:
 *     tags: [Reviews]
 *     summary: Consulter mes avis
 *     description: Retourne les avis déposés par le patient authentifié, y compris leur statut de modération.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des avis du patient.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/MyReview' }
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
 *         description: Erreur interne lors de la lecture des avis.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get(
  "/mine",
  authenticate,
  authorize(Role.PATIENT),
  controller.listMine,
);

/**
 * @openapi
 * /reviews/received:
 *   get:
 *     tags: [Reviews]
 *     summary: Consulter les avis reçus
 *     description: Retourne les avis visibles du psychologue authentifié, avec les patients anonymisés.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 30, default: 10 }
 *     responses:
 *       200:
 *         description: Avis reçus paginés et statistiques visibles.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PsychologistReviewPage' }
 *       400:
 *         description: Paramètres de pagination invalides.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Réservé aux psychologues.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Profil psychologue introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de la lecture des avis.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get(
  "/received",
  authenticate,
  authorize(Role.PSYCHOLOGIST),
  validateQuery(reviewListQuerySchema),
  controller.listReceived,
);

/**
 * @openapi
 * /reviews/{id}:
 *   delete:
 *     tags: [Reviews]
 *     summary: Supprimer mon avis
 *     description: Supprime définitivement un avis appartenant au patient authentifié. Un avis masqué par la modération ne peut pas être supprimé.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID de l'avis.
 *         schema: { type: string, example: clx8k2j0a0000abcd1234efgh }
 *     responses:
 *       204:
 *         description: Avis supprimé sans contenu de réponse.
 *       400:
 *         description: Identifiant d'avis invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: L'avis appartient à un autre patient, le compte n'est pas patient ou l'avis a été masqué par la modération.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Avis introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de la suppression de l'avis.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.delete(
  "/:id",
  authenticate,
  authorize(Role.PATIENT),
  validateParams(reviewParamsSchema),
  controller.remove,
);

export default router;
