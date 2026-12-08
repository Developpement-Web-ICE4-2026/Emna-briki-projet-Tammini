import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import {
  validate,
  validateParams,
  validateQuery,
} from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../common.schemas";
import * as controller from "./concern-categories.controller";
import {
  categoryListQuerySchema,
  createCategorySchema,
  updateCategorySchema,
} from "./concern-categories.schemas";

const router = Router();

/**
 * @openapi
 * /concern-categories:
 *   get:
 *     tags: [Catégories]
 *     summary: Lister les catégories de difficultés
 *     description: Renvoie les catégories triées par nom, avec une recherche facultative.
 *     parameters:
 *       - in: query
 *         name: search
 *         description: Texte recherché dans le nom.
 *         schema:
 *           type: string
 *         example: émotions
 *     responses:
 *       200:
 *         description: Liste des catégories.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ConcernCategory'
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
router.get("/", validateQuery(categoryListQuerySchema), controller.list);

/**
 * @openapi
 * /concern-categories/{id}:
 *   get:
 *     tags: [Catégories]
 *     summary: Consulter une catégorie et ses mots-clés
 *     description: Renvoie la catégorie avec ses mots-clés triés par nom.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID de la catégorie.
 *         schema:
 *           type: string
 *         example: clx8k2j0a0000abcd1234efgh
 *     responses:
 *       200:
 *         description: Catégorie trouvée avec ses mots-clés.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ConcernCategory'
 *       400:
 *         description: Identifiant invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Catégorie inconnue.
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
 * /concern-categories:
 *   post:
 *     tags: [Catégories]
 *     summary: Créer une catégorie
 *     description: Crée une catégorie de difficultés. Réservé aux administrateurs.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ConcernCategoryInput'
 *           example:
 *             name: Émotions
 *     responses:
 *       201:
 *         description: Catégorie créée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ConcernCategory'
 *       400:
 *         description: Données invalides.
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
 *         description: Une catégorie porte déjà ce nom.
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
  validate(createCategorySchema),
  controller.create,
);

/**
 * @openapi
 * /concern-categories/{id}:
 *   put:
 *     tags: [Catégories]
 *     summary: Modifier une catégorie
 *     description: Modifie le nom d'une catégorie. Réservé aux administrateurs.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID de la catégorie.
 *         schema:
 *           type: string
 *         example: clx8k2j0a0000abcd1234efgh
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ConcernCategoryUpdateInput'
 *           example:
 *             name: Émotions et humeur
 *     responses:
 *       200:
 *         description: Catégorie modifiée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ConcernCategory'
 *       400:
 *         description: Identifiant ou données invalides.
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
 *         description: Catégorie inconnue.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Une catégorie porte déjà ce nom.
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
  validate(updateCategorySchema),
  controller.update,
);

/**
 * @openapi
 * /concern-categories/{id}:
 *   delete:
 *     tags: [Catégories]
 *     summary: Supprimer une catégorie
 *     description: Supprime une catégorie vide. Réservé aux administrateurs.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID de la catégorie.
 *         schema:
 *           type: string
 *         example: clx8k2j0a0000abcd1234efgh
 *     responses:
 *       204:
 *         description: Catégorie supprimée sans contenu de réponse.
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
 *         description: Catégorie inconnue.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: La catégorie contient encore des mots-clés.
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
