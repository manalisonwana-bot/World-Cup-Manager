import { Router, type IRouter } from "express";
import healthRouter from "./health";
import teamsRouter from "./teams";
import stadiumsRouter from "./stadiums";
import matchesRouter from "./matches";
import gatesRouter from "./gates";
import crowdRouter from "./crowd";
import incidentsRouter from "./incidents";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(teamsRouter);
router.use(stadiumsRouter);
router.use(matchesRouter);
router.use(gatesRouter);
router.use(crowdRouter);
router.use(incidentsRouter);
router.use(dashboardRouter);

export default router;
