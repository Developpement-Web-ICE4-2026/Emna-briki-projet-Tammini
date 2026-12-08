import { Router } from "express";
import adminRouter from "./admin.routes";
import healthRouter from "./health.routes";
import authRouter from "../modules/auth/auth.routes";
import psychologistsRouter from "../modules/psychologists/psychologists.routes";

const router = Router();

router.use("/health", healthRouter);
router.use("/auth", authRouter);
router.use("/psychologists", psychologistsRouter);
router.use("/admin", adminRouter);

export default router;
