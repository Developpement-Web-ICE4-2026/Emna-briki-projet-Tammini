import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import {
  validate,
  validateParams,
  validateQuery
} from "../../middlewares/validate.middleware";
import * as controller from "./concerns.controller";
import {
  concernIdParamsSchema,
  concernListQuerySchema,
  createConcernSchema,
  replaceConcernSpecialtiesSchema,
  updateConcernSchema
} from "./concerns.schemas";

const router = Router();
const adminOnly = [authenticate, authorize(Role.ADMIN)];

/**
 * @openapi
 * /concerns:
 *   get:
 *     tags: [Mots-clés]
 *     summary: Lister les mots-clés
 *     description: Liste publique triée par nom; chaque mot-clé inclut sa catégorie et ses spécialités.
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string, example: anxiété }
 *         description: Recherche insensible à la casse dans le nom.
 *       - in: query
 *         name: categoryId
 *         schema: { type: string, example: cm12345678901234567890128 }
 *         description: Filtre par identifiant CUID de catégorie.
 *     responses:
 *       200:
 *         description: Liste des mots-clés.
 *         content:
 *           application/json:
 *             schema: { type: array, items: { $ref: '#/components/schemas/Concern' } }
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
router.get("/", validateQuery(concernListQuerySchema), controller.list);

/**
 * @openapi
 * /concerns/{id}:
 *   get:
 *     tags: [Mots-clés]
 *     summary: Consulter un mot-clé
 *     description: Retourne le mot-clé avec sa catégorie et ses spécialités associées.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, example: cm12345678901234567890126 }
 *     responses:
 *       200:
 *         description: Mot-clé trouvé.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Concern' }
 *       400:
 *         description: Identifiant CUID invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Mot-clé introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get("/:id", validateParams(concernIdParamsSchema), controller.getById);

/**
 * @openapi
 * /concerns:
 *   post:
 *     tags: [Mots-clés]
 *     summary: Créer un mot-clé
 *     description: Réservé aux administrateurs. Les spécialités facultatives sont associées dans la même transaction.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ConcernCreateRequest' }
 *           example:
 *             name: Anxiété
 *             categoryId: cm12345678901234567890128
 *             specialtyIds: [cm12345678901234567890125]
 *     responses:
 *       201:
 *         description: Mot-clé créé.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Concern' }
 *       400:
 *         description: Données ou identifiants invalides.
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
 *         description: Catégorie ou spécialité introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Nom déjà utilisé dans cette catégorie.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.post("/", ...adminOnly, validate(createConcernSchema), controller.create);

/**
 * @openapi
 * /concerns/{id}:
 *   put:
 *     tags: [Mots-clés]
 *     summary: Modifier un mot-clé
 *     description: Réservé aux administrateurs. Les spécialités fournies remplacent les liens existants.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, example: cm12345678901234567890126 }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ConcernUpdateRequest' }
 *           example: { name: Anxiété, categoryId: cm12345678901234567890128 }
 *     responses:
 *       200:
 *         description: Mot-clé mis à jour.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Concern' }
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
 *         description: Mot-clé, catégorie ou spécialité introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Nom déjà utilisé dans cette catégorie.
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
  validateParams(concernIdParamsSchema),
  validate(updateConcernSchema),
  controller.update
);

/**
 * @openapi
 * /concerns/{id}/specialties:
 *   put:
 *     tags: [Mots-clés]
 *     summary: Remplacer les spécialités d'un mot-clé
 *     description: Remplace les associations dans une transaction. Réservé aux administrateurs.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, example: cm12345678901234567890126 }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ConcernSpecialtiesRequest' }
 *           example: { specialtyIds: [cm12345678901234567890125] }
 *     responses:
 *       200:
 *         description: Mot-clé et nouveaux liens retournés.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Concern' }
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
 *         description: Mot-clé ou spécialité introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Association en conflit.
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
  "/:id/specialties",
  ...adminOnly,
  validateParams(concernIdParamsSchema),
  validate(replaceConcernSpecialtiesSchema),
  controller.replaceSpecialties
);

/**
 * @openapi
 * /concerns/{id}:
 *   delete:
 *     tags: [Mots-clés]
 *     summary: Supprimer un mot-clé
 *     description: Réservé aux administrateurs; un mot-clé encore utilisé ne peut pas être supprimé.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, example: cm12345678901234567890126 }
 *     responses:
 *       204:
 *         description: Mot-clé supprimé.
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
 *         description: Mot-clé introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Mot-clé encore utilisé.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.delete("/:id", ...adminOnly, validateParams(concernIdParamsSchema), controller.remove);

export default router;
