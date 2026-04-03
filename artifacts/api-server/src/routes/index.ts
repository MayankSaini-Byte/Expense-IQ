import { Router, type IRouter } from "express";
import healthRouter from "./health";
import categoriesRouter from "./categories";
import triggersRouter from "./triggers";
import transactionsRouter from "./transactions";
import insightsRouter from "./insights";

const router: IRouter = Router();

router.use(healthRouter);
router.use(categoriesRouter);
router.use(triggersRouter);
router.use(transactionsRouter);
router.use(insightsRouter);

export default router;
