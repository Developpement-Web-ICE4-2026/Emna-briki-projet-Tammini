import { Role } from "@prisma/client";
import { Router } from "express";
import {
  authenticate,
  authorize,
  optionalAuthenticate
} from "../../middlewares/auth.middleware";
import {
  validate,
  validateParams,
  validateQuery
} from "../../middlewares/validate.middleware";
import * as reviewsController from "../reviews/reviews.controller";
import { reviewListQuerySchema } from "../reviews/reviews.schemas";
import * as psychologistsController from "./psychologists.controller";
import {
  psychologistIdParamsSchema,
  psychologistListQuerySchema,
  updatePsychologistProfileSchema
} from "./psychologists.schemas";

const router = Router();

/**
 * @openapi
 * /psychologists:
 *   get:
 *     tags: [Psychologues]
 *     summary: Rechercher des psychologues vérifiés
 *     description: Retourne uniquement les profils vérifiés associés à un compte actif. Le tri par défaut est alphabétique par nom.
 *     parameters:
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *         description: Filtre insensible à la casse sur la ville.
 *       - in: query
 *         name: specialtyId
 *         schema: { type: string, example: cm12345678901234567890125 }
 *         description: Identifiant CUID d'une spécialité.
 *       - in: query
 *         name: concernId
 *         schema: { type: string, example: cm12345678901234567890126 }
 *         description: Identifiant CUID d'un mot-clé.
 *       - in: query
 *         name: ageGroupId
 *         schema: { type: string, example: cm12345678901234567890127 }
 *         description: Identifiant CUID d'une tranche d'âge.
 *       - in: query
 *         name: language
 *         schema: { type: string, enum: [AR, FR, EN] }
 *         description: Langue parlée.
 *       - in: query
 *         name: priceMin
 *         schema: { type: number, example: 50 }
 *         description: Tarif minimum inclus.
 *       - in: query
 *         name: priceMax
 *         schema: { type: number, example: 120 }
 *         description: Tarif maximum inclus.
 *       - in: query
 *         name: minRating
 *         schema: { type: integer, minimum: 1, maximum: 5 }
 *         description: Note moyenne minimale, calculée uniquement sur les avis visibles.
 *       - in: query
 *         name: search
 *         schema: { type: string, example: Amira }
 *         description: Recherche insensible à la casse sur le prénom ou le nom.
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 30, default: 9 }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [name, price_asc, price_desc, experience], default: name }
 *     responses:
 *       200:
 *         description: Résultats paginés.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PsychologistSearchResponse'
 *             example:
 *               items: []
 *               total: 0
 *               page: 1
 *               limit: 9
 *               totalPages: 0
 *       400:
 *         description: Paramètres de recherche invalides.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de la recherche.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get("/", validateQuery(psychologistListQuerySchema), psychologistsController.listPublic);

/**
 * @openapi
 * /psychologists/me:
 *   get:
 *     tags: [Psychologues]
 *     summary: Consulter son profil professionnel
 *     description: Retourne le profil complet du psychologue authentifié, y compris les informations de vérification privées.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil complet du psychologue.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PsychologistOwnProfile' }
 *       401:
 *         description: Authentification requise ou token invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Le compte n'est pas un psychologue ou est suspendu.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Profil psychologue introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de la lecture du profil.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get("/me", authenticate, authorize(Role.PSYCHOLOGIST), psychologistsController.getMe);

/**
 * @openapi
 * /psychologists/me:
 *   put:
 *     tags: [Psychologues]
 *     summary: Mettre à jour son profil professionnel
 *     description: Remplace les associations fournies dans une transaction. Une modification des diplômes ou du numéro d'enregistrement d'un profil vérifié relance la vérification manuelle.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PsychologistProfileUpdateRequest' }
 *           example:
 *             biography: Psychologue spécialisée en thérapies cognitives.
 *             photoUrl: https://i.pravatar.cc/300?img=47
 *             diplomas: Master en psychologie clinique
 *             licenseNumber: TN-PSY-2040
 *             experienceYears: 8
 *             consultationPrice: 80
 *             city: Tunis
 *             officeAddress: 12 avenue Habib Bourguiba, Tunis
 *             languages: [AR, FR]
 *             specialtyIds: [cm12345678901234567890125]
 *             concernIds: [cm12345678901234567890126]
 *             ageGroupIds: [cm12345678901234567890127]
 *     responses:
 *       200:
 *         description: Profil mis à jour.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PsychologistOwnProfile' }
 *       400:
 *         description: Données invalides ou identifiant de référence inexistant.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou token invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Le compte n'est pas un psychologue ou est suspendu.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Profil psychologue introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de la mise à jour.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.put(
  "/me",
  authenticate,
  authorize(Role.PSYCHOLOGIST),
  validate(updatePsychologistProfileSchema),
  psychologistsController.updateMe
);

/**
 * @openapi
 * /psychologists/me/submit:
 *   patch:
 *     tags: [Psychologues]
 *     summary: Soumettre son profil à la vérification
 *     description: Vérifie les informations obligatoires et place le profil complet en attente de vérification.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil soumis; le statut est EN_ATTENTE et le commentaire est effacé.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PsychologistOwnProfile' }
 *       400:
 *         description: Profil incomplet; missingFields contient les clés des champs à compléter.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/MissingFieldsErrorResponse' }
 *             example:
 *               message: Le profil est incomplet.
 *               status: 400
 *               missingFields: [biography, specialtyIds, ageGroupIds]
 *       401:
 *         description: Authentification requise ou token invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Le compte n'est pas un psychologue ou est suspendu.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Profil psychologue introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de la soumission.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.patch(
  "/me/submit",
  authenticate,
  authorize(Role.PSYCHOLOGIST),
  psychologistsController.submitMe
);

/**
 * @openapi
 * /psychologists/{id}/reviews:
 *   get:
 *     tags: [Reviews]
 *     summary: Consulter les avis publics d'un psychologue
 *     description: Retourne les avis non masqués, du plus récent au plus ancien. Le patient est affiché avec son prénom et l'initiale de son nom uniquement.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID du profil psychologue.
 *         schema: { type: string, example: cm12345678901234567890123 }
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 30, default: 10 }
 *     responses:
 *       200:
 *         description: Avis publics paginés et statistiques calculées sur les avis visibles.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PsychologistReviewPage' }
 *       400:
 *         description: Identifiant CUID ou paramètres de pagination invalides.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Profil inexistant, non vérifié ou associé à un compte inactif.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de la lecture des avis.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get(
  "/:id/reviews",
  validateParams(psychologistIdParamsSchema),
  validateQuery(reviewListQuerySchema),
  reviewsController.listForPsychologist
);

/**
 * @openapi
 * /psychologists/{id}:
 *   get:
 *     tags: [Psychologues]
 *     summary: Consulter un profil public
 *     description: Retourne un profil vérifié et actif sans numéro d'enregistrement, adresse e-mail ni téléphone. Un token patient facultatif ajoute l'indicateur isFavorite.
 *     security:
 *       - bearerAuth: []
 *       - {}
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID du profil psychologue.
 *         schema: { type: string, example: cm12345678901234567890123 }
 *     responses:
 *       200:
 *         description: Profil professionnel public.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PsychologistPublicProfile' }
 *       400:
 *         description: Identifiant CUID invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Le token facultatif fourni est invalide ou expiré.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Le compte authentifié est suspendu.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Profil inexistant, non vérifié ou associé à un compte inactif.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors de la lecture du profil.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get(
  "/:id",
  validateParams(psychologistIdParamsSchema),
  optionalAuthenticate,
  psychologistsController.getPublic
);

export default router;
