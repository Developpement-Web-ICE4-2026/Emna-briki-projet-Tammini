import { Router } from "express";
import adminRouter from "./admin.routes";
import healthRouter from "./health.routes";
import authRouter from "../modules/auth/auth.routes";
import psychologistsRouter from "../modules/psychologists/psychologists.routes";
import specialtiesRouter from "../modules/specialties/specialties.routes";
import concernCategoriesRouter from "../modules/concern-categories/concern-categories.routes";
import concernsRouter from "../modules/concerns/concerns.routes";
import ageGroupsRouter from "../modules/age-groups/age-groups.routes";
import availabilitiesRouter from "../modules/availabilities/availabilities.routes";
import appointmentsRouter from "../modules/appointments/appointments.routes";
import matchingRouter from "../modules/matching/matching.routes";
import reviewsRouter from "../modules/reviews/reviews.routes";
import favoritesRouter from "../modules/favorites/favorites.routes";

const router = Router();

router.use("/health", healthRouter);
router.use("/auth", authRouter);
router.use("/specialties", specialtiesRouter);
router.use("/concern-categories", concernCategoriesRouter);
router.use("/concerns", concernsRouter);
router.use("/age-groups", ageGroupsRouter);
router.use("/psychologists", psychologistsRouter);
router.use("/availabilities", availabilitiesRouter);
router.use("/appointments", appointmentsRouter);
router.use("/matching", matchingRouter);
router.use("/reviews", reviewsRouter);
router.use("/favorites", favoritesRouter);
router.use("/admin", adminRouter);

export default router;
