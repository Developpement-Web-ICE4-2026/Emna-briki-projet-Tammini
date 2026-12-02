import { Router } from "express";
import { prisma } from "../config/prisma";

const router = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [System]
 *     summary: Health check endpoint
 *     description: Checks whether the API and database are running.
 *     responses:
 *       200:
 *         description: The API and database are healthy.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - status
 *                 - database
 *                 - timestamp
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 database:
 *                   type: string
 *                   enum: [up, down]
 *                   example: up
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       503:
 *         description: The database is unavailable.
 */
router.get("/", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: "ok",
      database: "up",
      timestamp: new Date().toISOString()
    });
  } catch {
    res.status(503).json({
      status: "error",
      database: "down",
      timestamp: new Date().toISOString()
    });
  }
});

export default router;
