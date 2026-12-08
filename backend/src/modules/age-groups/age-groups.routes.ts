import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import {
  validate,
  validateParams,
  validateQuery
} from "../../middlewares/validate.middleware";
import * as controller from "./age-groups.controller";
import {
  ageGroupIdParamsSchema,
  ageGroupListQuerySchema,
  createAgeGroupSchema,
  updateAgeGroupSchema
} from "./age-groups.schemas";

const router = Router();
const adminOnly = [authenticate, authorize(Role.ADMIN)];

/**
 * @openapi
 * /age-groups:
 *   get:
 *     tags: [Tranches d'âge]
 *     summary: Lister les tranches d'âge
 *     description: Liste publique triée par nom; recherche facultative insensible à la casse.
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string, example: adultes }
 *         description: Recherche dans le nom.
 *     responses:
 *       200:
 *         description: Liste des tranches d'âge.
 *         content:
 *           application/json:
 *             schema: { type: array, items: { $ref: '#/components/schemas/AgeGroup' } }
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
router.get("/", validateQuery(ageGroupListQuerySchema), controller.list);

/**
 * @openapi
 * /age-groups/{id}:
 *   get:
 *     tags: [Tranches d'âge]
 *     summary: Consulter une tranche d'âge
 *     description: Retourne une tranche d'âge par son identifiant CUID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, example: cm12345678901234567890127 }
 *     responses:
 *       200:
 *         description: Tranche d'âge trouvée.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AgeGroup' }
 *       400:
 *         description: Identifiant CUID invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Tranche d'âge introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get("/:id", validateParams(ageGroupIdParamsSchema), controller.getById);

/**
 * @openapi
 * /age-groups:
 *   post:
 *     tags: [Tranches d'âge]
 *     summary: Créer une tranche d'âge
 *     description: Réservé aux administrateurs. minAge et maxAge sont compris entre 0 et 120; maxAge peut être nul.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AgeGroupCreateRequest' }
 *           example: { name: Adultes, minAge: 18, maxAge: 64 }
 *     responses:
 *       201:
 *         description: Tranche d'âge créée.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AgeGroup' }
 *       400:
 *         description: Données invalides ou intervalle incohérent.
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
 *         description: Une tranche d'âge porte déjà ce nom.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.post("/", ...adminOnly, validate(createAgeGroupSchema), controller.create);

/**
 * @openapi
 * /age-groups/{id}:
 *   put:
 *     tags: [Tranches d'âge]
 *     summary: Modifier une tranche d'âge
 *     description: Réservé aux administrateurs. La plage résultante reste comprise entre 0 et 120.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, example: cm12345678901234567890127 }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AgeGroupUpdateRequest' }
 *           example: { minAge: 18, maxAge: 64 }
 *     responses:
 *       200:
 *         description: Tranche d'âge mise à jour.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AgeGroup' }
 *       400:
 *         description: Identifiant, données ou intervalle invalide.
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
 *         description: Tranche d'âge introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Nom déjà utilisé ou tranche encore utilisée.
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
  validateParams(ageGroupIdParamsSchema),
  validate(updateAgeGroupSchema),
  controller.update
);

/**
 * @openapi
 * /age-groups/{id}:
 *   delete:
 *     tags: [Tranches d'âge]
 *     summary: Supprimer une tranche d'âge
 *     description: Réservé aux administrateurs; une tranche encore utilisée ne peut pas être supprimée.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, example: cm12345678901234567890127 }
 *     responses:
 *       204:
 *         description: Tranche d'âge supprimée.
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
 *         description: Tranche d'âge introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Tranche d'âge encore utilisée.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.delete("/:id", ...adminOnly, validateParams(ageGroupIdParamsSchema), controller.remove);

export default router;
