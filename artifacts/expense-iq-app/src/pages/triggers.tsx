import { useListTriggers, useGetSpendingByTrigger } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Loader2, Brain, Target, Zap } from "lucide-react";

export function Triggers() {
  const { data: triggers, isLoading: trigLoading } = useListTriggers();
  const { data: triggerSpend, isLoading: spendLoading } = useGetSpendingByTrigger();

  if (trigLoading || spendLoading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const formatCurrency = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <motion.div className="space-y-8" variants={containerVariants} initial="hidden" animate="show">
      <motion.div variants={itemVariants} className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight">Understanding Triggers</h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Money isn't just math; it's emotion. Triggers are the feelings, situations, or environments that prompt us to spend impulsively. By identifying them, you take back control.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={itemVariants}>
          <Card className="bg-primary/5 border-primary/20 h-full">
            <CardHeader>
              <Brain className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Awareness</CardTitle>
              <CardDescription>Notice the feeling before the purchase.</CardDescription>
            </CardHeader>
          </Card>
        </motion.div>
        <motion.div variants={itemVariants}>
          <Card className="bg-primary/5 border-primary/20 h-full">
            <CardHeader>
              <Target className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Pause</CardTitle>
              <CardDescription>Create a gap between impulse and action.</CardDescription>
            </CardHeader>
          </Card>
        </motion.div>
        <motion.div variants={itemVariants}>
          <Card className="bg-primary/5 border-primary/20 h-full">
            <CardHeader>
              <Zap className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Redirect</CardTitle>
              <CardDescription>Find a free way to soothe the underlying need.</CardDescription>
            </CardHeader>
          </Card>
        </motion.div>
      </div>

      <motion.div variants={itemVariants} className="mt-12">
        <h2 className="text-2xl font-bold mb-6">Your Personal Trigger Profile</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {triggers?.map(trigger => {
            const spend = triggerSpend?.find(ts => ts.triggerId === trigger.id);
            const total = spend?.total || 0;
            const count = spend?.count || 0;
            
            return (
              <Card key={trigger.id} className="overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl bg-secondary w-12 h-12 flex items-center justify-center rounded-xl">
                      {trigger.emoji}
                    </div>
                    <div>
                      <CardTitle>{trigger.name}</CardTitle>
                      <CardDescription>{trigger.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="bg-secondary/30 pt-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Total Spent</p>
                      <p className="text-2xl font-bold">{formatCurrency(total)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground mb-1">Occurrences</p>
                      <p className="text-2xl font-bold text-primary">{count}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
