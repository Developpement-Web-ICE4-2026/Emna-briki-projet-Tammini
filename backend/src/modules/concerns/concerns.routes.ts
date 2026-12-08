import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import {
  validate,
  validateParams,
  validateQuery,
} from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../common.schemas";
import * as controller from "./concerns.controller";
import {
  concernListQuerySchema,
  createConcernSchema,
  replaceConcernSpecialtiesSchema,
  updateConcernSchema,
} from "./concerns.schemas";

const router = Router();

/**
 * @openapi
 * /concerns:
 *   get:
 *     tags: [Mots-clés]
 *     summary: Lister les mots-clés
 *     description: Renvoie les mots-clés triés par nom, avec leur catégorie et leurs spécialités associées.
 *     parameters:
 *       - in: query
 *         name: search
 *         description: Texte recherché dans le nom.
 *         schema:
 *           type: string
 *         example: anxiété
 *       - in: query
 *         name: categoryId
 *         description: Filtrer par identifiant CUID de catégorie.
 *         schema:
 *           type: string
 *         example: clx8k2j0a0000abcd1234efgh
 *     responses:
 *       200:
 *         description: Liste des mots-clés avec catégorie et spécialités.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Concern'
 *       400:
 *         description: Paramètre de recherche ou identifiant de catégorie invalide.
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
router.get("/", validateQuery(concernListQuerySchema), controller.list);

/**
 * @openapi
 * /concerns/{id}:
 *   get:
 *     tags: [Mots-clés]
 *     summary: Consulter un mot-clé
 *     description: Renvoie un mot-clé avec sa catégorie et ses spécialités associées.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID du mot-clé.
 *         schema:
 *           type: string
 *         example: clx8k2j0a0000abcd1234efgh
 *     responses:
 *       200:
 *         description: Mot-clé trouvé.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Concern'
 *       400:
 *         description: Identifiant invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Mot-clé inconnu.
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
 * /concerns:
 *   post:
 *     tags: [Mots-clés]
 *     summary: Créer un mot-clé
 *     description: Crée un mot-clé et ses associations de spécialités facultatives. Réservé aux administrateurs.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ConcernInput'
 *           example:
 *             name: Anxiété
 *             categoryId: clx8k2j0a0000abcd1234efgh
 *             specialtyIds: [clx8k2j0a0000abcd1234efgh]
 *     responses:
 *       201:
 *         description: Mot-clé créé avec sa catégorie et ses spécialités.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Concern'
 *       400:
 *         description: Données invalides ou catégorie/spécialité inconnue.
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
 *         description: Un mot-clé porte déjà ce nom.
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
  validate(createConcernSchema),
  controller.create,
);

/**
 * @openapi
 * /concerns/{id}:
 *   put:
 *     tags: [Mots-clés]
 *     summary: Modifier un mot-clé
 *     description: Modifie les champs et, si fourni, remplace les spécialités associées. Réservé aux administrateurs.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID du mot-clé.
 *         schema:
 *           type: string
 *         example: clx8k2j0a0000abcd1234efgh
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ConcernUpdateInput'
 *           example:
 *             name: Anxiété
 *             categoryId: clx8k2j0a0000abcd1234efgh
 *             specialtyIds: [clx8k2j0a0000abcd1234efgh]
 *     responses:
 *       200:
 *         description: Mot-clé modifié.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Concern'
 *       400:
 *         description: Identifiant ou données invalides, catégorie ou spécialité inconnue.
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
 *         description: Mot-clé inconnu.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Un mot-clé porte déjà ce nom.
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
  validate(updateConcernSchema),
  controller.update,
);

/**
 * @openapi
 * /concerns/{id}/specialties:
 *   put:
 *     tags: [Mots-clés]
 *     summary: Remplacer les spécialités d'un mot-clé
 *     description: Remplace toutes les associations par la liste fournie, y compris par une liste vide. Réservé aux administrateurs.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID du mot-clé.
 *         schema:
 *           type: string
 *         example: clx8k2j0a0000abcd1234efgh
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ConcernSpecialtiesInput'
 *           example:
 *             specialtyIds: [clx8k2j0a0000abcd1234efgh]
 *     responses:
 *       200:
 *         description: Associations remplacées.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Concern'
 *       400:
 *         description: Identifiant invalide ou spécialité inconnue.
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
 *         description: Mot-clé inconnu.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Une association est entrée en conflit.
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
  "/:id/specialties",
  authenticate,
  authorize(Role.ADMIN),
  validateParams(idParamsSchema),
  validate(replaceConcernSpecialtiesSchema),
  controller.replaceSpecialties,
);

/**
 * @openapi
 * /concerns/{id}:
 *   delete:
 *     tags: [Mots-clés]
 *     summary: Supprimer un mot-clé
 *     description: Supprime un mot-clé non utilisé par des profils, des spécialités ou des questionnaires. Réservé aux administrateurs.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID du mot-clé.
 *         schema:
 *           type: string
 *         example: clx8k2j0a0000abcd1234efgh
 *     responses:
 *       204:
 *         description: Mot-clé supprimé sans contenu de réponse.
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
 *         description: Mot-clé inconnu.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Le mot-clé est encore utilisé.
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
