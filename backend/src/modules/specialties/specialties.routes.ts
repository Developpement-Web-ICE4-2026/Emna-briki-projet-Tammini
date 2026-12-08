import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import {
  validate,
  validateParams,
  validateQuery
} from "../../middlewares/validate.middleware";
import * as controller from "./specialties.controller";
import {
  createSpecialtySchema,
  specialtyIdParamsSchema,
  specialtyListQuerySchema,
  updateSpecialtySchema
} from "./specialties.schemas";

const router = Router();
const adminOnly = [authenticate, authorize(Role.ADMIN)];

/**
 * @openapi
 * /specialties:
 *   get:
 *     tags: [Spécialités]
 *     summary: Lister les spécialités
 *     description: Liste publique triée par nom; recherche facultative insensible à la casse.
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string, example: clinique }
 *         description: Recherche dans le nom.
 *     responses:
 *       200:
 *         description: Liste des spécialités.
 *         content:
 *           application/json:
 *             schema: { type: array, items: { $ref: '#/components/schemas/Specialty' } }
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
router.get("/", validateQuery(specialtyListQuerySchema), controller.list);

/**
 * @openapi
 * /specialties/{id}:
 *   get:
 *     tags: [Spécialités]
 *     summary: Consulter une spécialité
 *     description: Retourne une spécialité par son identifiant CUID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, example: cm12345678901234567890125 }
 *     responses:
 *       200:
 *         description: Spécialité trouvée.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Specialty' }
 *       400:
 *         description: Identifiant CUID invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Spécialité introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get("/:id", validateParams(specialtyIdParamsSchema), controller.getById);

/**
 * @openapi
 * /specialties:
 *   post:
 *     tags: [Spécialités]
 *     summary: Créer une spécialité
 *     description: Réservé aux administrateurs.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/SpecialtyWriteRequest' }
 *           example: { name: Psychologie clinique, description: Accompagnement clinique. }
 *     responses:
 *       201:
 *         description: Spécialité créée.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Specialty' }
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
 *         description: Une spécialité porte déjà ce nom.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.post("/", ...adminOnly, validate(createSpecialtySchema), controller.create);

/**
 * @openapi
 * /specialties/{id}:
 *   put:
 *     tags: [Spécialités]
 *     summary: Modifier une spécialité
 *     description: Réservé aux administrateurs.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, example: cm12345678901234567890125 }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/SpecialtyUpdateRequest' }
 *           example: { name: Psychologie clinique, description: Description mise à jour. }
 *     responses:
 *       200:
 *         description: Spécialité mise à jour.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Specialty' }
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
 *         description: Spécialité introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Nom déjà utilisé ou spécialité toujours utilisée.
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
  validateParams(specialtyIdParamsSchema),
  validate(updateSpecialtySchema),
  controller.update
);

/**
 * @openapi
 * /specialties/{id}:
 *   delete:
 *     tags: [Spécialités]
 *     summary: Supprimer une spécialité
 *     description: Réservé aux administrateurs; une spécialité utilisée ne peut pas être supprimée.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, example: cm12345678901234567890125 }
 *     responses:
 *       204:
 *         description: Spécialité supprimée.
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
 *         description: Spécialité introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Spécialité encore utilisée.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.delete("/:id", ...adminOnly, validateParams(specialtyIdParamsSchema), controller.remove);

export default router;
