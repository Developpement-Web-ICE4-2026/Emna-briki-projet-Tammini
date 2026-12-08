import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import {
  validate,
  validateParams,
  validateQuery
} from "../../middlewares/validate.middleware";
import * as controller from "./concern-categories.controller";
import {
  concernCategoryIdParamsSchema,
  concernCategoryListQuerySchema,
  createConcernCategorySchema,
  updateConcernCategorySchema
} from "./concern-categories.schemas";

const router = Router();
const adminOnly = [authenticate, authorize(Role.ADMIN)];

/**
 * @openapi
 * /concern-categories:
 *   get:
 *     tags: [Catégories]
 *     summary: Lister les catégories de mots-clés
 *     description: Liste publique triée par nom; recherche facultative insensible à la casse.
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string, example: Émotions }
 *         description: Recherche dans le nom.
 *     responses:
 *       200:
 *         description: Liste des catégories.
 *         content:
 *           application/json:
 *             schema: { type: array, items: { $ref: '#/components/schemas/ConcernCategory' } }
 *       400:
 *         description: Paramètres invalides.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get("/", validateQuery(concernCategoryListQuerySchema), controller.list);

/**
 * @openapi
 * /concern-categories/{id}:
 *   get:
 *     tags: [Catégories]
 *     summary: Consulter une catégorie et ses mots-clés
 *     description: Retourne la catégorie avec ses mots-clés et les spécialités associées.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, example: cm12345678901234567890128 }
 *     responses:
 *       200:
 *         description: Catégorie avec ses mots-clés.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ConcernCategoryWithConcerns' }
 *       400:
 *         description: Identifiant CUID invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Catégorie introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get("/:id", validateParams(concernCategoryIdParamsSchema), controller.getById);

/**
 * @openapi
 * /concern-categories:
 *   post:
 *     tags: [Catégories]
 *     summary: Créer une catégorie
 *     description: Réservé aux administrateurs.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ConcernCategoryWriteRequest' }
 *           example: { name: Émotions }
 *     responses:
 *       201:
 *         description: Catégorie créée.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ConcernCategory' }
 *       400:
 *         description: Données invalides.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Accès réservé aux administrateurs.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Une catégorie porte déjà ce nom.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.post("/", ...adminOnly, validate(createConcernCategorySchema), controller.create);

/**
 * @openapi
 * /concern-categories/{id}:
 *   put:
 *     tags: [Catégories]
 *     summary: Modifier une catégorie
 *     description: Réservé aux administrateurs.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, example: cm12345678901234567890128 }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ConcernCategoryUpdateRequest' }
 *           example: { name: Vie émotionnelle }
 *     responses:
 *       200:
 *         description: Catégorie mise à jour.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ConcernCategory' }
 *       400:
 *         description: Identifiant ou données invalides.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Accès réservé aux administrateurs.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Catégorie introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Nom déjà utilisé ou catégorie encore utilisée.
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
  ...adminOnly,
  validateParams(concernCategoryIdParamsSchema),
  validate(updateConcernCategorySchema),
  controller.update
);

/**
 * @openapi
 * /concern-categories/{id}:
 *   delete:
 *     tags: [Catégories]
 *     summary: Supprimer une catégorie
 *     description: Réservé aux administrateurs; une catégorie contenant des mots-clés ne peut pas être supprimée.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, example: cm12345678901234567890128 }
 *     responses:
 *       204:
 *         description: Catégorie supprimée.
 *       400:
 *         description: Identifiant CUID invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Accès réservé aux administrateurs.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Catégorie introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Catégorie contenant encore des mots-clés.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.delete("/:id", ...adminOnly, validateParams(concernCategoryIdParamsSchema), controller.remove);

export default router;
