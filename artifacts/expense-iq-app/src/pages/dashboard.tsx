import { useGetDashboardInsights, useGetWeeklyTrend, useGetRecentActivity, useGetSpendingByCategory } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { motion } from "framer-motion";
import { Loader2, ArrowDownRight, Wallet, BarChart2, CalendarDays } from "lucide-react";

export function Dashboard() {
  const { data: insights, isLoading: insightsLoading } = useGetDashboardInsights();
  const { data: weeklyTrend, isLoading: trendLoading } = useGetWeeklyTrend();
  const { data: recentActivity, isLoading: activityLoading } = useGetRecentActivity({ limit: 5 });
  const { data: categorySpend } = useGetSpendingByCategory();

  if (insightsLoading || trendLoading || activityLoading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 24 } },
  };

  const impulsivePct = (insights?.impulsiveSpendPercent || 0).toFixed(1);
  const topCategory = categorySpend?.[0];

  return (
    <motion.div className="space-y-8" variants={containerVariants} initial="hidden" animate="show">
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold tracking-tight">Welcome back, Jane</h1>
        <p className="text-muted-foreground mt-1">Here's your financial mirror for this month.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div variants={itemVariants}>
          <Card className="bg-primary/5 border-primary/10">
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Spent</CardTitle>
              <Wallet className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{formatCurrency(insights?.totalSpent || 0)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {insights?.totalBudget && (
                  <span>
                    {Math.round(((insights?.totalSpent || 0) / insights.totalBudget) * 100)}% of monthly budget
                  </span>
                )}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Questionable Spend</CardTitle>
              <ArrowDownRight className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-500">{impulsivePct}%</div>
              <p className="text-xs text-muted-foreground mt-1">of your purchases weren't planned</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Top Category</CardTitle>
              <BarChart2 className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-foreground">
                {topCategory?.categoryName || insights?.topTrigger || "—"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {topCategory ? `${Number(topCategory.percentage).toFixed(1)}% of total spend` : "No data yet"}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Daily Average</CardTitle>
              <CalendarDays className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {formatCurrency(insights?.avgDailySpend || 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Based on {insights?.transactionCount || 0} transactions
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Spending Flow</CardTitle>
              <CardDescription>Your planned vs unplanned spending over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyTrend || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorPlanned" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorImpulsive" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="week"
                      tickFormatter={(val) => {
                        const d = new Date(val + "T00:00:00");
                        return d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
                      }}
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tickFormatter={(val) => `$${val}`}
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      formatter={(value: number) => [`$${value}`, undefined]}
                      contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="planned"
                      stackId="1"
                      stroke="hsl(var(--primary))"
                      fill="url(#colorPlanned)"
                      name="Planned"
                    />
                    <Area
                      type="monotone"
                      dataKey="impulsive"
                      stackId="2"
                      stroke="hsl(var(--accent))"
                      fill="url(#colorImpulsive)"
                      name="Unplanned"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your latest transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity?.length ? (
                  recentActivity.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
                    >
                      <div>
                        <p className="font-medium text-sm">{tx.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-muted-foreground">{tx.categoryName}</span>
                          {tx.purchaseValue && (
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full ${
                                tx.purchaseValue === "essential"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : tx.purchaseValue === "worthwhile"
                                  ? "bg-blue-100 text-blue-700"
                                  : tx.purchaseValue === "impulse"
                                  ? "bg-orange-100 text-orange-700"
                                  : "bg-rose-100 text-rose-700"
                              }`}
                            >
                              {tx.purchaseValue === "essential"
                                ? "Had to get it"
                                : tx.purchaseValue === "worthwhile"
                                ? "Worth it"
                                : tx.purchaseValue === "impulse"
                                ? "Wanted it"
                                : "Regret it"}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="font-semibold text-sm">{formatCurrency(tx.amount)}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-muted-foreground text-sm">No transactions yet.</div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
