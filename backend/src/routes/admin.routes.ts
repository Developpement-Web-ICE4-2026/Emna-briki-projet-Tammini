import { Router } from "express";
import statisticsRouter from "../modules/admin/admin-statistics.routes";
import verificationsRouter from "../modules/psychologists/admin-verifications.routes";

const router = Router();

router.use("/statistics", statisticsRouter);
router.use("/verifications", verificationsRouter);

export default router;
