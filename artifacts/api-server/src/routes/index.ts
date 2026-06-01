import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import organizationsRouter from "./organizations";
import usersRouter from "./users";
import surveysRouter from "./surveys";
import questionsRouter from "./questions";
import responsesRouter from "./responses";
import syncRouter from "./sync";
import dashboardRouter from "./dashboard";
import adminRouter from "./admin";
import publicRouter from "./public";

const router: IRouter = Router();

router.use(healthRouter);
router.use(publicRouter);
router.use(authRouter);
router.use(organizationsRouter);
router.use(usersRouter);
router.use(surveysRouter);
router.use(questionsRouter);
router.use(responsesRouter);
router.use(syncRouter);
router.use(dashboardRouter);
router.use(adminRouter);

export default router;
