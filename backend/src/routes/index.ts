import { Router } from "express";
import healthRouter from "./health.routes";
import authRouter from "../modules/auth/auth.routes";
import specialtiesRouter from "../modules/specialties/specialties.routes";
import concernCategoriesRouter from "../modules/concern-categories/concern-categories.routes";
import concernsRouter from "../modules/concerns/concerns.routes";
import ageGroupsRouter from "../modules/age-groups/age-groups.routes";

const router = Router();

router.use("/health", healthRouter);
router.use("/auth", authRouter);
router.use("/specialties", specialtiesRouter);
router.use("/concern-categories", concernCategoriesRouter);
router.use("/concerns", concernsRouter);
router.use("/age-groups", ageGroupsRouter);

export default router;
