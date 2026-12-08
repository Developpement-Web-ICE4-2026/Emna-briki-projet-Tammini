import { Router } from "express";
import verificationsRouter from "../modules/psychologists/admin-verifications.routes";

const router = Router();

router.use("/verifications", verificationsRouter);

export default router;
