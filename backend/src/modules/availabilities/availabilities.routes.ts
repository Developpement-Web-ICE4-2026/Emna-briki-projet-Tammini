import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import {
  validate,
  validateParams,
  validateQuery,
} from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../common.schemas";
import * as controller from "./availabilities.controller";
import {
  createAvailabilitySchema,
  myAvailabilityQuerySchema,
  publicAvailabilityQuerySchema,
  updateAvailabilitySchema,
} from "./availabilities.schemas";

const router = Router();

/**
 * @openapi
 * /availabilities:
 *   get:
 *     tags: [Disponibilités]
 *     summary: Lister les créneaux publics
 *     description: Retourne les créneaux disponibles futurs des psychologues vérifiés ayant un compte actif, triés par date et heure.
 *     parameters:
 *       - in: query
 *         name: psychologistId
 *         schema: { type: string, example: clx8k2j0a0000abcd1234efgh }
 *         description: Filtrer sur le profil psychologue (CUID).
 *       - in: query
 *         name: from
 *         schema: { type: string, format: date, example: "2026-12-12" }
 *         description: Première date incluse.
 *       - in: query
 *         name: to
 *         schema: { type: string, format: date, example: "2026-12-25" }
 *         description: Dernière date incluse.
 *     responses:
 *       200:
 *         description: Créneaux disponibles.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Availability' }
 *       400:
 *         description: Paramètre invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get("/", validateQuery(publicAvailabilityQuerySchema), controller.listPublic);

/**
 * @openapi
 * /availabilities/mine:
 *   get:
 *     tags: [Disponibilités]
 *     summary: Lister ses créneaux
 *     description: Retourne les créneaux du psychologue authentifié, y compris les créneaux passés ou réservés.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: from
 *         schema: { type: string, format: date, example: "2026-12-12" }
 *         description: Première date incluse.
 *       - in: query
 *         name: to
 *         schema: { type: string, format: date, example: "2026-12-25" }
 *         description: Dernière date incluse.
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [AVAILABLE, BOOKED] }
 *         description: Filtrer par statut du créneau.
 *     responses:
 *       200:
 *         description: Créneaux du psychologue.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Availability' }
 *       400:
 *         description: Paramètre invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Accès réservé aux psychologues.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Profil psychologue introuvable.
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
  "/mine",
  authenticate,
  authorize(Role.PSYCHOLOGIST),
  validateQuery(myAvailabilityQuerySchema),
  controller.listMine,
);

/**
 * @openapi
 * /availabilities/{id}:
 *   get:
 *     tags: [Disponibilités]
 *     summary: Consulter un créneau public
 *     description: Retourne un créneau disponible et futur appartenant à un psychologue vérifié et actif.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID du créneau.
 *         schema: { type: string, example: clx8k2j0a0000abcd1234efgh }
 *     responses:
 *       200:
 *         description: Créneau disponible.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Availability' }
 *       400:
 *         description: Identifiant CUID invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Créneau inexistant, passé, réservé ou non public.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get("/:id", validateParams(idParamsSchema), controller.getById);

/**
 * @openapi
 * /availabilities:
 *   post:
 *     tags: [Disponibilités]
 *     summary: Créer un créneau
 *     description: Crée un créneau futur appartenant au psychologue authentifié et refuse tout chevauchement le même jour.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AvailabilityInput' }
 *           example:
 *             date: "2026-12-18"
 *             startTime: "09:00"
 *             endTime: "10:00"
 *     responses:
 *       201:
 *         description: Créneau créé.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Availability' }
 *       400:
 *         description: Date passée, heures invalides ou intervalle incorrect.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Accès réservé aux psychologues.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Profil psychologue introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Le créneau chevauche une disponibilité existante.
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
  authorize(Role.PSYCHOLOGIST),
  validate(createAvailabilitySchema),
  controller.create,
);

/**
 * @openapi
 * /availabilities/{id}:
 *   put:
 *     tags: [Disponibilités]
 *     summary: Modifier un créneau
 *     description: Modifie un créneau appartenant au psychologue authentifié, s'il n'est ni réservé ni demandé.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID du créneau.
 *         schema: { type: string, example: clx8k2j0a0000abcd1234efgh }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AvailabilityUpdateInput' }
 *           example:
 *             date: "2026-12-19"
 *             startTime: "10:00"
 *             endTime: "11:00"
 *     responses:
 *       200:
 *         description: Créneau modifié.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Availability' }
 *       400:
 *         description: Données invalides, date passée ou intervalle incorrect.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Accès réservé au propriétaire du créneau.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Créneau ou profil introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Chevauchement ou créneau déjà demandé/réservé.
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
  "/:id",
  authenticate,
  authorize(Role.PSYCHOLOGIST),
  validateParams(idParamsSchema),
  validate(updateAvailabilitySchema),
  controller.update,
);

/**
 * @openapi
 * /availabilities/{id}:
 *   delete:
 *     tags: [Disponibilités]
 *     summary: Supprimer un créneau
 *     description: Supprime un créneau appartenant au psychologue authentifié s'il n'est ni demandé, ni réservé, ni lié à un rendez-vous conservé.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID du créneau.
 *         schema: { type: string, example: clx8k2j0a0000abcd1234efgh }
 *     responses:
 *       204:
 *         description: Créneau supprimé sans contenu de réponse.
 *       400:
 *         description: Identifiant CUID invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Accès réservé au propriétaire du créneau.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Créneau ou profil introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Créneau demandé, réservé ou encore lié à un rendez-vous historique.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.delete(
  "/:id",
  authenticate,
  authorize(Role.PSYCHOLOGIST),
  validateParams(idParamsSchema),
  controller.remove,
);

export default router;
