import { useState } from "react";
import { useGetDashboardInsights, useGetWeeklyTrend, useGetRecentActivity, useGetSpendingByTrigger } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell, BarChart, Bar, Legend } from "recharts";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Loader2, ArrowUpRight, ArrowDownRight, Target, Brain, Frown } from "lucide-react";

export function Dashboard() {
  const { data: insights, isLoading: insightsLoading } = useGetDashboardInsights();
  const { data: weeklyTrend, isLoading: trendLoading } = useGetWeeklyTrend();
  const { data: recentActivity, isLoading: activityLoading } = useGetRecentActivity({ limit: 5 });
  const { data: triggerSpend, isLoading: triggersLoading } = useGetSpendingByTrigger();

  if (insightsLoading || trendLoading || activityLoading || triggersLoading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const formatCurrency = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold tracking-tight">Welcome back, Jane</h1>
        <p className="text-muted-foreground mt-1">Here's your financial mirror for this month.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div variants={itemVariants}>
          <Card className="bg-primary/5 border-primary/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Spent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{formatCurrency(insights?.totalSpent || 0)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {insights?.totalBudget && (
                  <span>{Math.round(((insights?.totalSpent || 0) / insights.totalBudget) * 100)}% of monthly budget</span>
                )}
              </p>
            </CardContent>
          </Card>
        </motion.div>
        
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Impulsive Spending</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-destructive">
                {(insights?.impulsiveSpendPercent || 0).toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <ArrowDownRight className="h-3 w-3 text-emerald-500" />
                <span>5% better than last month</span>
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Top Trigger</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-foreground flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                {insights?.topTrigger || "None yet"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {formatCurrency(insights?.topTriggerAmount || 0)} spent
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Daily Average</CardTitle>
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
              <CardDescription>Your planned vs impulsive spending over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyTrend || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorPlanned" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorImpulsive" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="week" tickFormatter={(val) => { const d = new Date(val + 'T00:00:00'); return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }); }} fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis tickFormatter={(val) => `$${val}`} fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      formatter={(value: number) => [`$${value}`, undefined]}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Legend />
                    <Area type="monotone" dataKey="planned" stackId="1" stroke="hsl(var(--primary))" fill="url(#colorPlanned)" name="Planned" />
                    <Area type="monotone" dataKey="impulsive" stackId="2" stroke="hsl(var(--destructive))" fill="url(#colorImpulsive)" name="Impulsive" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Recent Mirrors</CardTitle>
              <CardDescription>Your latest transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity?.length ? (
                  recentActivity.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                      <div>
                        <p className="font-medium text-sm">{tx.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-muted-foreground">{tx.categoryName}</span>
                          {tx.triggerName && (
                            <span className="text-xs px-2 py-0.5 bg-secondary text-secondary-foreground rounded-full">
                              {tx.triggerEmoji} {tx.triggerName}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="font-semibold text-sm">
                        {formatCurrency(tx.amount)}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-muted-foreground text-sm">
                    No transactions yet.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
