import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { validate, validateParams, validateQuery } from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../common.schemas";
import * as controller from "./appointments.controller";
import {
  appointmentListQuerySchema,
  createAppointmentSchema,
  updateAppointmentStatusSchema,
} from "./appointments.schemas";

const router = Router();

/**
 * @openapi
 * /appointments:
 *   post:
 *     tags: [Rendez-vous]
 *     summary: Demander un rendez-vous
 *     description: Crée une demande PENDING sur un créneau disponible. Plusieurs patients peuvent demander le même créneau; le psychologue confirme une demande.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateAppointmentInput' }
 *           example:
 *             availabilityId: clx8k2j0a0000abcd1234efgh
 *     responses:
 *       201:
 *         description: Demande de rendez-vous créée.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Appointment' }
 *       400:
 *         description: Identifiant de créneau invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Réservé aux patients.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Créneau introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Créneau non réservable ou demande active déjà présente pour ce patient et ce créneau.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.post(
  "/",
  authenticate,
  authorize(Role.PATIENT),
  validate(createAppointmentSchema),
  controller.create,
);

/**
 * @openapi
 * /appointments:
 *   get:
 *     tags: [Rendez-vous]
 *     summary: Lister les rendez-vous
 *     description: Retourne uniquement les rendez-vous visibles par le rôle connecté, avec pagination. Les patients voient les détails publics du psychologue; les psychologues voient le nom et le téléphone du patient, sans réponses au questionnaire.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [PENDING, CONFIRMED, REFUSED, CANCELLED, COMPLETED, NO_SHOW] }
 *         description: Filtrer par statut.
 *       - in: query
 *         name: scope
 *         schema: { type: string, enum: [upcoming, past], default: upcoming }
 *         description: Rendez-vous à venir ou passés selon l'heure de début.
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 30, default: 10 }
 *     responses:
 *       200:
 *         description: Page de rendez-vous.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AppointmentPage' }
 *       400:
 *         description: Paramètres invalides.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Accès interdit par le rôle.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Profil psychologue introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get(
  "/",
  authenticate,
  validateQuery(appointmentListQuerySchema),
  controller.list,
);

/**
 * @openapi
 * /appointments/{id}:
 *   get:
 *     tags: [Rendez-vous]
 *     summary: Consulter un rendez-vous
 *     description: Accessible uniquement au patient ou psychologue participant, ou à un administrateur.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID du rendez-vous.
 *         schema: { type: string, example: clx8k2j0a0000abcd1234efgh }
 *     responses:
 *       200:
 *         description: Détail du rendez-vous.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Appointment' }
 *       400:
 *         description: Identifiant CUID invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: L'utilisateur ne participe pas à ce rendez-vous.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Rendez-vous introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get(
  "/:id",
  authenticate,
  validateParams(idParamsSchema),
  controller.getById,
);

/**
 * @openapi
 * /appointments/{id}/status:
 *   patch:
 *     tags: [Rendez-vous]
 *     summary: Changer le statut d'un rendez-vous
 *     description: Applique les transitions autorisées selon le statut courant et le rôle. La confirmation réserve le créneau et refuse les autres demandes en attente dans une transaction.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant CUID du rendez-vous.
 *         schema: { type: string, example: clx8k2j0a0000abcd1234efgh }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/UpdateAppointmentStatusInput' }
 *           example:
 *             status: CONFIRMED
 *     responses:
 *       200:
 *         description: Statut modifié.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Appointment' }
 *       400:
 *         description: Identifiant ou statut invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Authentification requise ou invalide.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: L'utilisateur n'est pas autorisé à modifier ce rendez-vous.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Rendez-vous introuvable.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Transition interdite, créneau déjà pris ou rendez-vous pas encore commencé.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Erreur interne.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.patch(
  "/:id/status",
  authenticate,
  validateParams(idParamsSchema),
  validate(updateAppointmentStatusSchema),
  controller.updateStatus,
);

export default router;
