import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import {
  validate,
  validateParams,
  validateQuery,
} from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../common.schemas";
import * as controller from "./age-groups.controller";
import {
  ageGroupListQuerySchema,
  createAgeGroupSchema,
  updateAgeGroupSchema,
} from "./age-groups.schemas";

const router = Router();

/**
 * @openapi
 * /age-groups:
 *   get:
 *     tags: [Tranches d'âge]
 *     summary: Lister les tranches d'âge
 *     description: Renvoie les tranches d'âge triées par nom, avec une recherche facultative.
 *     parameters:
 *       - in: query
 *         name: search
 *         description: Texte recherché dans le nom.
 *         schema:
 *           type: string
 *         example: enfants
 *     responses:
 *       200:
 *         description: Liste des tranches d'âge.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/AgeGroup'
 *       400:
 *         description: Paramètre de recherche invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/", validateQuery(ageGroupListQuerySchema), controller.list);

/**
 * @openapi
 * /age-groups/{id}:
 *   get:
 *     tags: [Tranches d'âge]
 *     summary: Consulter une tranche d'âge
 *     description: Renvoie une tranche d'âge à partir de son identifiant CUID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID de la tranche d'âge.
 *         schema:
 *           type: string
 *         example: clx8k2j0a0000abcd1234efgh
 *     responses:
 *       200:
 *         description: Tranche d'âge trouvée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AgeGroup'
 *       400:
 *         description: Identifiant invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Tranche d'âge inconnue.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/:id", validateParams(idParamsSchema), controller.getById);

/**
 * @openapi
 * /age-groups:
 *   post:
 *     tags: [Tranches d'âge]
 *     summary: Créer une tranche d'âge
 *     description: Crée une tranche d'âge dont les bornes sont comprises entre 0 et 120 ans. Réservé aux administrateurs.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AgeGroupInput'
 *           example:
 *             name: Adolescents
 *             minAge: 13
 *             maxAge: 17
 *     responses:
 *       201:
 *         description: Tranche d'âge créée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AgeGroup'
 *       400:
 *         description: Données invalides ou bornes d'âge incohérentes.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Réservé aux administrateurs.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Une tranche d'âge porte déjà ce nom.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  "/",
  authenticate,
  authorize(Role.ADMIN),
  validate(createAgeGroupSchema),
  controller.create,
);

/**
 * @openapi
 * /age-groups/{id}:
 *   put:
 *     tags: [Tranches d'âge]
 *     summary: Modifier une tranche d'âge
 *     description: Modifie les champs fournis et valide la cohérence des bornes. Réservé aux administrateurs.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID de la tranche d'âge.
 *         schema:
 *           type: string
 *         example: clx8k2j0a0000abcd1234efgh
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AgeGroupUpdateInput'
 *           example:
 *             minAge: 15
 *             maxAge: 19
 *     responses:
 *       200:
 *         description: Tranche d'âge modifiée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AgeGroup'
 *       400:
 *         description: Identifiant ou données invalides, bornes incohérentes.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Réservé aux administrateurs.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Tranche d'âge inconnue.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Une tranche d'âge porte déjà ce nom.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.put(
  "/:id",
  authenticate,
  authorize(Role.ADMIN),
  validateParams(idParamsSchema),
  validate(updateAgeGroupSchema),
  controller.update,
);

/**
 * @openapi
 * /age-groups/{id}:
 *   delete:
 *     tags: [Tranches d'âge]
 *     summary: Supprimer une tranche d'âge
 *     description: Supprime une tranche d'âge non attribuée à des psychologues. Réservé aux administrateurs.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID de la tranche d'âge.
 *         schema:
 *           type: string
 *         example: clx8k2j0a0000abcd1234efgh
 *     responses:
 *       204:
 *         description: Tranche d'âge supprimée sans contenu de réponse.
 *       400:
 *         description: Identifiant invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Réservé aux administrateurs.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Tranche d'âge inconnue.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: La tranche d'âge est encore utilisée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete(
  "/:id",
  authenticate,
  authorize(Role.ADMIN),
  validateParams(idParamsSchema),
  controller.remove,
);

export default router;
