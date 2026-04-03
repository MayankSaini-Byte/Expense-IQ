import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, transactionsTable, categoriesTable, triggersTable } from "@workspace/db";
import {
  ListTransactionsQueryParams,
  ListTransactionsResponse,
  CreateTransactionBody,
  GetTransactionParams,
  GetTransactionResponse,
  DeleteTransactionParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function enrichTransaction(tx: typeof transactionsTable.$inferSelect) {
  const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, tx.categoryId));
  let trigger = null;
  if (tx.triggerId) {
    const results = await db.select().from(triggersTable).where(eq(triggersTable.id, tx.triggerId));
    trigger = results[0] ?? null;
  }
  return {
    id: tx.id,
    amount: parseFloat(tx.amount),
    description: tx.description,
    categoryId: tx.categoryId,
    categoryName: category?.name ?? "Unknown",
    triggerId: tx.triggerId ?? undefined,
    triggerName: trigger?.name ?? undefined,
    triggerEmoji: trigger?.emoji ?? undefined,
    purchaseValue: (tx.purchaseValue as "essential" | "worthwhile" | "impulse" | "regret" | undefined) ?? undefined,
    date: tx.date,
    note: tx.note ?? undefined,
    createdAt: tx.createdAt.toISOString(),
  };
}

router.get("/transactions", async (req, res): Promise<void> => {
  const queryParsed = ListTransactionsQueryParams.safeParse(req.query);
  if (!queryParsed.success) {
    res.status(400).json({ error: queryParsed.error.message });
    return;
  }

  const { month } = queryParsed.data;

  let allTxs = await db
    .select()
    .from(transactionsTable)
    .orderBy(desc(transactionsTable.date), desc(transactionsTable.createdAt));

  if (month) {
    allTxs = allTxs.filter((tx) => tx.date.startsWith(month));
  }

  const enriched = await Promise.all(allTxs.map(enrichTransaction));
  res.json(ListTransactionsResponse.parse(enriched));
});

router.post("/transactions", async (req, res): Promise<void> => {
  const parsed = CreateTransactionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [tx] = await db
    .insert(transactionsTable)
    .values({
      amount: String(parsed.data.amount),
      description: parsed.data.description,
      categoryId: parsed.data.categoryId,
      triggerId: parsed.data.triggerId ?? null,
      purchaseValue: parsed.data.purchaseValue ?? null,
      date: parsed.data.date,
      note: parsed.data.note ?? null,
    })
    .returning();

  const enriched = await enrichTransaction(tx);
  res.status(201).json(GetTransactionResponse.parse(enriched));
});

router.get("/transactions/:id", async (req, res): Promise<void> => {
  const params = GetTransactionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [tx] = await db.select().from(transactionsTable).where(eq(transactionsTable.id, params.data.id));
  if (!tx) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }

  const enriched = await enrichTransaction(tx);
  res.json(GetTransactionResponse.parse(enriched));
});

router.delete("/transactions", async (_req, res): Promise<void> => {
  await db.delete(transactionsTable);
  res.sendStatus(204);
});

router.delete("/transactions/:id", async (req, res): Promise<void> => {
  const params = DeleteTransactionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(transactionsTable)
    .where(eq(transactionsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
