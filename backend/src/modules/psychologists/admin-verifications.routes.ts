import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import {
  validate,
  validateParams,
  validateQuery
} from "../../middlewares/validate.middleware";
import * as verificationsController from "./admin-verifications.controller";
import {
  verificationDecisionSchema,
  verificationIdParamsSchema,
  verificationListQuerySchema
} from "./admin-verifications.schemas";

const router = Router();

/**
 * @openapi
 * /admin/verifications:
 *   get:
 *     tags: [Administration]
 *     summary: Lister les profils à vérifier
 *     description: Liste les profils correspondant au statut demandé, avec les informations déclarées nécessaires au premier examen.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         description: Statut ciblé; EN_ATTENTE par défaut.
 *         schema: { type: string, enum: [EN_ATTENTE, VERIFIE, REFUSE, A_COMPLETER], default: EN_ATTENTE }
 *     responses:
 *       200:
 *         description: Liste des profils à examiner.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/VerificationListItem' }
 *       400:
 *         description: Statut invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou token invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Accès réservé aux administrateurs.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors du chargement des profils.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get(
  "/",
  authenticate,
  authorize(Role.ADMIN),
  validateQuery(verificationListQuerySchema),
  verificationsController.list
);

/**
 * @openapi
 * /admin/verifications/{id}:
 *   get:
 *     tags: [Administration]
 *     summary: Consulter un dossier de vérification
 *     description: Retourne le profil complet et les coordonnées déclarées pour l'examen par un administrateur.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID du profil psychologue.
 *         schema: { type: string, example: cm12345678901234567890123 }
 *     responses:
 *       200:
 *         description: Dossier complet du psychologue.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PsychologistOwnProfile' }
 *       400:
 *         description: Identifiant CUID invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou token invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Accès réservé aux administrateurs.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Profil introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne lors du chargement du dossier.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get(
  "/:id",
  authenticate,
  authorize(Role.ADMIN),
  validateParams(verificationIdParamsSchema),
  verificationsController.get
);

/**
 * @openapi
 * /admin/verifications/{id}:
 *   put:
 *     tags: [Administration]
 *     summary: Décider de la vérification d'un profil
 *     description: Vérifie le profil, le refuse ou demande des compléments. Un commentaire d'au moins cinq caractères est requis sauf pour VERIFIE.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID du profil psychologue.
 *         schema: { type: string, example: cm12345678901234567890123 }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/VerificationDecisionRequest' }
 *           example:
 *             status: A_COMPLETER
 *             comment: Merci de préciser votre expérience professionnelle.
 *     responses:
 *       200:
 *         description: Statut et commentaire de vérification mis à jour.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PsychologistOwnProfile' }
 *       400:
 *         description: Statut, commentaire ou identifiant invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou token invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Accès réservé aux administrateurs.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Profil introuvable.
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
  "/:id",
  authenticate,
  authorize(Role.ADMIN),
  validateParams(verificationIdParamsSchema),
  validate(verificationDecisionSchema),
  verificationsController.decide
);

export default router;
