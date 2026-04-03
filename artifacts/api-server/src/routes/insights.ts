import { Router, type IRouter } from "express";
import { db, transactionsTable, categoriesTable, triggersTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import {
  GetDashboardInsightsQueryParams,
  GetDashboardInsightsResponse,
  GetSpendingByCategoryQueryParams,
  GetSpendingByCategoryResponse,
  GetSpendingByTriggerQueryParams,
  GetSpendingByTriggerResponse,
  GetWeeklyTrendResponse,
  GetRecentActivityQueryParams,
  GetRecentActivityResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getEnrichedTransactions(month?: string) {
  const allTxs = await db.select().from(transactionsTable).orderBy(desc(transactionsTable.date));
  const categories = await db.select().from(categoriesTable);
  const triggers = await db.select().from(triggersTable);

  const catMap = new Map(categories.map((c) => [c.id, c]));
  const trigMap = new Map(triggers.map((t) => [t.id, t]));

  const filtered = month ? allTxs.filter((tx) => tx.date.startsWith(month)) : allTxs;

  return filtered.map((tx) => {
    const cat = catMap.get(tx.categoryId);
    const trig = tx.triggerId ? trigMap.get(tx.triggerId) : null;
    return {
      ...tx,
      amount: parseFloat(tx.amount),
      categoryName: cat?.name ?? "Unknown",
      categoryIcon: cat?.icon ?? "",
      categoryColor: cat?.color ?? "#ccc",
      triggerName: trig?.name ?? null,
      triggerEmoji: trig?.emoji ?? null,
      triggerDescription: trig?.description ?? null,
    };
  });
}

router.get("/insights/dashboard", async (req, res): Promise<void> => {
  const queryParsed = GetDashboardInsightsQueryParams.safeParse(req.query);
  if (!queryParsed.success) {
    res.status(400).json({ error: queryParsed.error.message });
    return;
  }

  const { month } = queryParsed.data;
  const txs = await getEnrichedTransactions(month);

  const totalSpent = txs.reduce((sum, tx) => sum + tx.amount, 0);
  const totalBudget = 15000;
  const savingsRate = totalBudget > 0 ? Math.max(0, (totalBudget - totalSpent) / totalBudget) : 0;

  const triggerTotals = new Map<string, number>();
  let impulsiveTotal = 0;
  for (const tx of txs) {
    if (tx.triggerName) {
      const current = triggerTotals.get(tx.triggerName) ?? 0;
      triggerTotals.set(tx.triggerName, current + tx.amount);
      if (["Stress", "FOMO", "Boredom"].includes(tx.triggerName)) {
        impulsiveTotal += tx.amount;
      }
    }
  }

  let topTrigger: string | undefined;
  let topTriggerAmount = 0;
  for (const [name, amount] of triggerTotals.entries()) {
    if (amount > topTriggerAmount) {
      topTrigger = name;
      topTriggerAmount = amount;
    }
  }

  const uniqueDays = new Set(txs.map((tx) => tx.date)).size;
  const avgDailySpend = uniqueDays > 0 ? totalSpent / uniqueDays : 0;
  const impulsiveSpendPercent = totalSpent > 0 ? (impulsiveTotal / totalSpent) * 100 : 0;

  res.json(
    GetDashboardInsightsResponse.parse({
      totalSpent,
      totalBudget,
      savingsRate,
      topTrigger: topTrigger ?? undefined,
      topTriggerAmount,
      transactionCount: txs.length,
      avgDailySpend,
      impulsiveSpendPercent,
    })
  );
});

router.get("/insights/spending-by-category", async (req, res): Promise<void> => {
  const queryParsed = GetSpendingByCategoryQueryParams.safeParse(req.query);
  if (!queryParsed.success) {
    res.status(400).json({ error: queryParsed.error.message });
    return;
  }

  const { month } = queryParsed.data;
  const txs = await getEnrichedTransactions(month);

  const categoryMap = new Map<
    number,
    { categoryId: number; categoryName: string; icon: string; color: string; total: number; count: number }
  >();

  for (const tx of txs) {
    const existing = categoryMap.get(tx.categoryId);
    if (existing) {
      existing.total += tx.amount;
      existing.count++;
    } else {
      categoryMap.set(tx.categoryId, {
        categoryId: tx.categoryId,
        categoryName: tx.categoryName,
        icon: tx.categoryIcon,
        color: tx.categoryColor,
        total: tx.amount,
        count: 1,
      });
    }
  }

  const totalSpent = txs.reduce((sum, tx) => sum + tx.amount, 0);
  const result = Array.from(categoryMap.values()).map((cat) => ({
    ...cat,
    percentage: totalSpent > 0 ? (cat.total / totalSpent) * 100 : 0,
  }));

  result.sort((a, b) => b.total - a.total);

  res.json(GetSpendingByCategoryResponse.parse(result));
});

router.get("/insights/spending-by-trigger", async (req, res): Promise<void> => {
  const queryParsed = GetSpendingByTriggerQueryParams.safeParse(req.query);
  if (!queryParsed.success) {
    res.status(400).json({ error: queryParsed.error.message });
    return;
  }

  const { month } = queryParsed.data;
  const txs = await getEnrichedTransactions(month);

  const triggerMap = new Map<
    number,
    { triggerId: number; triggerName: string; emoji: string; total: number; count: number }
  >();

  const triggersAll = await db.select().from(triggersTable);
  for (const trig of triggersAll) {
    triggerMap.set(trig.id, { triggerId: trig.id, triggerName: trig.name, emoji: trig.emoji, total: 0, count: 0 });
  }

  for (const tx of txs) {
    if (tx.triggerId) {
      const existing = triggerMap.get(tx.triggerId);
      if (existing) {
        existing.total += tx.amount;
        existing.count++;
      }
    }
  }

  const totalSpent = txs.reduce((sum, tx) => sum + tx.amount, 0);
  const result = Array.from(triggerMap.values())
    .filter((t) => t.count > 0)
    .map((trig) => ({
      ...trig,
      percentage: totalSpent > 0 ? (trig.total / totalSpent) * 100 : 0,
    }));

  result.sort((a, b) => b.total - a.total);

  res.json(GetSpendingByTriggerResponse.parse(result));
});

router.get("/insights/weekly-trend", async (req, res): Promise<void> => {
  const txs = await getEnrichedTransactions();

  const weekMap = new Map<string, { week: string; total: number; impulsive: number; planned: number }>();
  const impulsiveTriggers = new Set(["Stress", "FOMO", "Boredom"]);

  for (const tx of txs) {
    const [year, month, day] = tx.date.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    const weekStart = new Date(year, month - 1, day - date.getDay());
    const weekKey = `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, "0")}-${String(weekStart.getDate()).padStart(2, "0")}`;

    const existing = weekMap.get(weekKey);
    const isImpulsive = tx.triggerName ? impulsiveTriggers.has(tx.triggerName) : false;

    if (existing) {
      existing.total += tx.amount;
      if (isImpulsive) existing.impulsive += tx.amount;
      else existing.planned += tx.amount;
    } else {
      weekMap.set(weekKey, {
        week: weekKey,
        total: tx.amount,
        impulsive: isImpulsive ? tx.amount : 0,
        planned: isImpulsive ? 0 : tx.amount,
      });
    }
  }

  const sorted = Array.from(weekMap.values()).sort((a, b) => a.week.localeCompare(b.week)).slice(-8);

  res.json(GetWeeklyTrendResponse.parse(sorted));
});

router.get("/insights/recent-activity", async (req, res): Promise<void> => {
  const queryParsed = GetRecentActivityQueryParams.safeParse(req.query);
  if (!queryParsed.success) {
    res.status(400).json({ error: queryParsed.error.message });
    return;
  }

  const limit = queryParsed.data.limit ?? 10;
  const txs = await getEnrichedTransactions();
  const recent = txs.slice(0, limit).map((tx) => ({
    id: tx.id,
    amount: tx.amount,
    description: tx.description,
    categoryId: tx.categoryId,
    categoryName: tx.categoryName,
    triggerId: tx.triggerId ?? undefined,
    triggerName: tx.triggerName ?? undefined,
    triggerEmoji: tx.triggerEmoji ?? undefined,
    date: tx.date,
    note: tx.note ?? undefined,
    createdAt: tx.createdAt.toISOString(),
  }));

  res.json(GetRecentActivityResponse.parse(recent));
});

export default router;
