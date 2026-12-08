import { Router } from "express";
import { validateQuery } from "../../middlewares/validate.middleware";
import * as referenceDataController from "./reference-data.controller";
import {
  concernListQuerySchema,
  referenceSearchQuerySchema
} from "./reference-data.schemas";

const router = Router();

/**
 * @openapi
 * /specialties:
 *   get:
 *     tags: [Spécialités]
 *     summary: Lister les spécialités
 *     description: Retourne les spécialités triées par nom, avec une recherche facultative.
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string, example: clinique }
 *         description: Recherche insensible à la casse dans le nom.
 *     responses:
 *       200:
 *         description: Liste des spécialités.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Specialty' }
 *       400:
 *         description: Paramètres de recherche invalides.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de la lecture des spécialités.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get(
  "/specialties",
  validateQuery(referenceSearchQuerySchema),
  referenceDataController.listSpecialties
);

/**
 * @openapi
 * /concerns:
 *   get:
 *     tags: [Mots-clés]
 *     summary: Lister les motifs d'accompagnement
 *     description: Retourne les motifs triés par nom, avec leur catégorie et leurs spécialités associées.
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string, example: anxiété }
 *         description: Recherche insensible à la casse dans le nom.
 *       - in: query
 *         name: categoryId
 *         schema: { type: string, example: cm12345678901234567890128 }
 *         description: Identifiant CUID d'une catégorie.
 *     responses:
 *       200:
 *         description: Liste des motifs d'accompagnement.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Concern' }
 *       400:
 *         description: Identifiant de catégorie invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de la lecture des motifs.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get(
  "/concerns",
  validateQuery(concernListQuerySchema),
  referenceDataController.listConcerns
);

/**
 * @openapi
 * /age-groups:
 *   get:
 *     tags: [Tranches d'âge]
 *     summary: Lister les tranches d'âge
 *     description: Retourne les tranches d'âge triées par nom, avec une recherche facultative.
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string, example: adultes }
 *         description: Recherche insensible à la casse dans le nom.
 *     responses:
 *       200:
 *         description: Liste des tranches d'âge.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/AgeGroup' }
 *       400:
 *         description: Paramètres de recherche invalides.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de la lecture des tranches d'âge.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get(
  "/age-groups",
  validateQuery(referenceSearchQuerySchema),
  referenceDataController.listAgeGroups
);

export default router;
