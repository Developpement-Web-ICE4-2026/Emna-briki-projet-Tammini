import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import * as controller from "./admin-statistics.controller";

const router = Router();

/**
 * @openapi
 * /admin/statistics:
 *   get:
 *     tags: [Admin]
 *     summary: Consulter les statistiques de la plateforme
 *     description: Retourne uniquement des totaux et agrégats, sans données personnelles.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistiques agrégées de la plateforme.
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AdminStatistics' }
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
 */
router.get("/", authenticate, authorize(Role.ADMIN), controller.getStatistics);

export default router;
