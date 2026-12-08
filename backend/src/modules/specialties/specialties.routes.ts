import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import {
  validate,
  validateParams,
  validateQuery,
} from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../common.schemas";
import * as controller from "./specialties.controller";
import {
  createSpecialtySchema,
  specialtyListQuerySchema,
  updateSpecialtySchema,
} from "./specialties.schemas";

const router = Router();

/**
 * @openapi
 * /specialties:
 *   get:
 *     tags: [Spécialités]
 *     summary: Lister les spécialités
 *     description: Renvoie les spécialités triées par nom, avec une recherche facultative.
 *     parameters:
 *       - in: query
 *         name: search
 *         description: Texte recherché dans le nom.
 *         schema:
 *           type: string
 *         example: clinique
 *     responses:
 *       200:
 *         description: Liste des spécialités.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Specialty'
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
router.get("/", validateQuery(specialtyListQuerySchema), controller.list);

/**
 * @openapi
 * /specialties/{id}:
 *   get:
 *     tags: [Spécialités]
 *     summary: Consulter une spécialité
 *     description: Renvoie une spécialité à partir de son identifiant CUID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID de la spécialité.
 *         schema:
 *           type: string
 *         example: clx8k2j0a0000abcd1234efgh
 *     responses:
 *       200:
 *         description: Spécialité trouvée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Specialty'
 *       400:
 *         description: Identifiant invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Spécialité inconnue.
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
 * /specialties:
 *   post:
 *     tags: [Spécialités]
 *     summary: Créer une spécialité
 *     description: Crée une spécialité. Réservé aux administrateurs.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SpecialtyInput'
 *           example:
 *             name: Psychologie clinique
 *             description: Accompagnement psychologique clinique.
 *     responses:
 *       201:
 *         description: Spécialité créée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Specialty'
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
 *         description: Une spécialité porte déjà ce nom.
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
  validate(createSpecialtySchema),
  controller.create,
);

/**
 * @openapi
 * /specialties/{id}:
 *   put:
 *     tags: [Spécialités]
 *     summary: Modifier une spécialité
 *     description: Modifie les champs fournis. Réservé aux administrateurs.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID de la spécialité.
 *         schema:
 *           type: string
 *         example: clx8k2j0a0000abcd1234efgh
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SpecialtyUpdateInput'
 *           example:
 *             description: Approche clinique adaptée aux besoins du patient.
 *     responses:
 *       200:
 *         description: Spécialité modifiée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Specialty'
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
 *         description: Spécialité inconnue.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Une spécialité porte déjà ce nom.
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
  validate(updateSpecialtySchema),
  controller.update,
);

/**
 * @openapi
 * /specialties/{id}:
 *   delete:
 *     tags: [Spécialités]
 *     summary: Supprimer une spécialité
 *     description: Supprime une spécialité non associée. Réservé aux administrateurs.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID de la spécialité.
 *         schema:
 *           type: string
 *         example: clx8k2j0a0000abcd1234efgh
 *     responses:
 *       204:
 *         description: Spécialité supprimée sans contenu de réponse.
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
 *         description: Spécialité inconnue.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: La spécialité est encore utilisée.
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
