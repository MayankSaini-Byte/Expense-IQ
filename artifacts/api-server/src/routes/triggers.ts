import { Router, type IRouter } from "express";
import { db, triggersTable } from "@workspace/db";
import { ListTriggersResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/triggers", async (req, res): Promise<void> => {
  const triggers = await db.select().from(triggersTable).orderBy(triggersTable.id);
  res.json(ListTriggersResponse.parse(triggers));
});

export default router;
