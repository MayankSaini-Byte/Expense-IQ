import { useState } from "react";
import { useListTransactions, useListCategories, useCreateTransaction, useDeleteTransaction, getListTransactionsQueryKey, getGetDashboardInsightsQueryKey, getGetWeeklyTrendQueryKey, getGetRecentActivityQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { format } from "date-fns";
import { Loader2, Plus, Search, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { customFetch } from "@workspace/api-client-react";

type PurchaseValue = "essential" | "worthwhile" | "impulse" | "regret";

const PURCHASE_OPTIONS: { value: PurchaseValue; label: string; sublabel: string; activeClass: string }[] = [
  {
    value: "essential",
    label: "Had to get it",
    sublabel: "A genuine need",
    activeClass: "border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-300",
  },
  {
    value: "worthwhile",
    label: "Worth it",
    sublabel: "Planned & happy about it",
    activeClass: "border-blue-500 bg-blue-50 text-blue-800 ring-2 ring-blue-300",
  },
  {
    value: "impulse",
    label: "Wanted it in the moment",
    sublabel: "Unplanned, but okay",
    activeClass: "border-orange-400 bg-orange-50 text-orange-800 ring-2 ring-orange-300",
  },
  {
    value: "regret",
    label: "Looking back… nah",
    sublabel: "Could've skipped this one",
    activeClass: "border-rose-400 bg-rose-50 text-rose-800 ring-2 ring-rose-300",
  },
];

const PURCHASE_VALUE_BADGES: Record<PurchaseValue, { label: string; className: string }> = {
  essential: { label: "Had to get it", className: "bg-emerald-100 text-emerald-700" },
  worthwhile: { label: "Worth it", className: "bg-blue-100 text-blue-700" },
  impulse: { label: "Wanted it", className: "bg-orange-100 text-orange-700" },
  regret: { label: "Regret it", className: "bg-rose-100 text-rose-700" },
};

const formSchema = z.object({
  amount: z.coerce.number().positive("Amount must be positive"),
  description: z.string().min(1, "Description is required"),
  categoryId: z.coerce.number().min(1, "Category is required"),
  purchaseValue: z.enum(["essential", "worthwhile", "impulse", "regret"]).optional(),
  date: z.string().min(1, "Date is required"),
  note: z.string().optional(),
});

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

export function Transactions() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteAllOpen, setIsDeleteAllOpen] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);

  const { data: transactions, isLoading: txLoading } = useListTransactions();
  const { data: categories } = useListCategories();

  const createMutation = useCreateTransaction({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardInsightsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetWeeklyTrendQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetRecentActivityQueryKey() });
        setIsDialogOpen(false);
        form.reset({
          amount: 0,
          description: "",
          categoryId: 0,
          purchaseValue: undefined,
          date: new Date().toISOString().split("T")[0],
          note: "",
        });
        toast({ title: "Transaction added" });
      },
    },
  });

  const deleteMutation = useDeleteTransaction({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardInsightsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetWeeklyTrendQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetRecentActivityQueryKey() });
        toast({ title: "Transaction deleted" });
      },
    },
  });

  const handleDeleteAll = async () => {
    setIsDeletingAll(true);
    try {
      await customFetch("/api/transactions", { method: "DELETE" });
      queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetDashboardInsightsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetWeeklyTrendQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetRecentActivityQueryKey() });
      toast({ title: "All transactions cleared" });
    } catch {
      toast({ title: "Failed to delete transactions", variant: "destructive" });
    } finally {
      setIsDeletingAll(false);
      setIsDeleteAllOpen(false);
    }
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 0,
      description: "",
      categoryId: 0,
      purchaseValue: undefined,
      date: new Date().toISOString().split("T")[0],
      note: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createMutation.mutate({
      data: {
        amount: values.amount,
        description: values.description,
        categoryId: values.categoryId,
        purchaseValue: values.purchaseValue,
        date: values.date,
        note: values.note,
      },
    });
  };

  const filteredTransactions = transactions?.filter(
    (tx) =>
      tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.categoryName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="text-muted-foreground">Every entry tells a story.</p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={isDeleteAllOpen} onOpenChange={setIsDeleteAllOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/10">
                <Trash2 className="h-4 w-4" /> Clear All
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Clear all transactions?</DialogTitle>
                <DialogDescription>
                  This will permanently delete all {transactions?.length ?? 0} transactions. This cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setIsDeleteAllOpen(false)}>Cancel</Button>
                <Button variant="destructive" onClick={handleDeleteAll} disabled={isDeletingAll}>
                  {isDeletingAll && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Yes, clear all
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" /> Add Entry
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[460px]">
              <DialogHeader>
                <DialogTitle>New Transaction</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 mt-2">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Amount (₹)</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.01" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>What did you spend on?</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Coffee, Netflix, Groceries…" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value?.toString()}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Pick a category…" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories?.map((c) => (
                              <SelectItem key={c.id} value={c.id.toString()}>
                                {c.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Controller
                    control={form.control}
                    name="purchaseValue"
                    render={({ field }) => (
                      <div className="space-y-2">
                        <p className="text-sm font-medium leading-none">How do you feel about this purchase?</p>
                        <div className="grid grid-cols-2 gap-2">
                          {PURCHASE_OPTIONS.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => field.onChange(field.value === opt.value ? undefined : opt.value)}
                              className={cn(
                                "flex flex-col items-start p-3 rounded-xl border-2 border-border text-left transition-all duration-150 hover:border-primary/40 cursor-pointer",
                                field.value === opt.value ? opt.activeClass : "bg-card"
                              )}
                            >
                              <span className="text-sm font-semibold leading-snug">{opt.label}</span>
                              <span className="text-xs text-muted-foreground mt-0.5">{opt.sublabel}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  />

                  <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                    {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Entry
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search descriptions or categories…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border-0 shadow-none focus-visible:ring-0 px-0"
            />
          </div>
        </CardHeader>
        <CardContent>
          {txLoading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Reflection</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No transactions found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTransactions?.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell className="text-sm text-muted-foreground">
                          {format(new Date(tx.date), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell className="font-medium">{tx.description}</TableCell>
                        <TableCell>
                          <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-secondary text-secondary-foreground">
                            {tx.categoryName}
                          </span>
                        </TableCell>
                        <TableCell>
                          {tx.purchaseValue && PURCHASE_VALUE_BADGES[tx.purchaseValue as PurchaseValue] ? (
                            <span
                              className={cn(
                                "inline-flex items-center px-2 py-1 rounded-md text-xs font-medium",
                                PURCHASE_VALUE_BADGES[tx.purchaseValue as PurchaseValue].className
                              )}
                            >
                              {PURCHASE_VALUE_BADGES[tx.purchaseValue as PurchaseValue].label}
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(tx.amount)}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => deleteMutation.mutate({ id: tx.id })}
                            disabled={deleteMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
