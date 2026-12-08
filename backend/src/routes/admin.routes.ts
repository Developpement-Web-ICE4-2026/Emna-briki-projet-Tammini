import { Role } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import verificationsRouter from "../modules/psychologists/admin-verifications.routes";

const router = Router();

router.use("/verifications", verificationsRouter);

/**
 * @openapi
 * /admin/ping:
 *   get:
 *     tags: [Admin]
 *     summary: Check admin role authorization
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: The authenticated admin can access this route.
 *       401:
 *         description: Missing or invalid token.
 *       403:
 *         description: The user is not an administrator or the account is suspended.
 */
router.get("/ping", authenticate, authorize(Role.ADMIN), (_req, res) => {
  res.json({ message: "pong" });
});

export default router;
