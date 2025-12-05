import { useMemo, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Receipt, Loader2 } from "lucide-react";
import { useExpenses, useCreateExpense } from "@/hooks/useApi";
import { BSDatePicker } from "@/components/ui/bsDatePicker";
import { adToBs, formatBSDate } from "@/lib/bsDate";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertExpenseSchema } from "@shared/schema";
import type { z } from "zod";

type ExpenseFormData = z.infer<typeof insertExpenseSchema>;

const defaultExpenseValues: ExpenseFormData = {
  category: "other",
  amount: "0",
  expenseDate: new Date(),
  description: "",
  notes: "",
};

const categoryColors: Record<string, string> = {
  rent: "bg-blue-100 text-blue-700",
  salary: "bg-green-100 text-green-700",
  transport: "bg-purple-100 text-purple-700",
  utilities: "bg-amber-100 text-amber-700",
  other: "bg-gray-100 text-gray-700",
};

export default function Expenses() {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const { data: expenses = [], isLoading } = useExpenses();
  const createExpense = useCreateExpense();

  const form = useForm<ExpenseFormData>({
    resolver: zodResolver(insertExpenseSchema),
    defaultValues: defaultExpenseValues,
  });

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const lastMonthDate = new Date(currentYear, currentMonth - 1, 1);

  const { thisMonthTotal, lastMonthTotal, categoryTotals } = useMemo(() => {
    const monthTotal = expenses
      .filter((expense) => {
        const date = new Date(expense.expenseDate);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      })
      .reduce((sum, exp) => sum + Number(exp.amount), 0);

    const previousMonthTotal = expenses
      .filter((expense) => {
        const date = new Date(expense.expenseDate);
        return date.getMonth() === lastMonthDate.getMonth() && date.getFullYear() === lastMonthDate.getFullYear();
      })
      .reduce((sum, exp) => sum + Number(exp.amount), 0);

    const categories = expenses.reduce<Record<string, number>>((acc, exp) => {
      const key = exp.category || "other";
      acc[key] = (acc[key] ?? 0) + Number(exp.amount);
      return acc;
    }, {});

    return {
      thisMonthTotal: monthTotal,
      lastMonthTotal: previousMonthTotal,
      categoryTotals: categories,
    };
  }, [expenses, currentMonth, currentYear, lastMonthDate]);

  const handleSubmit = async (data: ExpenseFormData) => {
    try {
      await createExpense.mutateAsync(data);
      toast({
        title: language === "ne" ? "खर्च थपियो" : "Expense added",
        description:
          language === "ne"
            ? "खर्च सफलतापूर्वक थपियो"
            : "Expense has been recorded successfully",
      });
      form.reset(defaultExpenseValues);
      setIsAddDialogOpen(false);
    } catch (error) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description:
          language === "ne" ? "खर्च लेख्न सकिएन" : "Unable to save expense",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2" data-testid="text-page-title">
            <Receipt className="h-7 w-7" />
            {t("expenses")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === "ne" ? "व्यवसाय खर्चहरूको अनुगमन" : "Track business expenses"}
          </p>
        </div>
        <Button
          size="lg"
          className="min-h-12"
          onClick={() => {
            form.reset(defaultExpenseValues);
            setIsAddDialogOpen(true);
          }}
          data-testid="button-add-expense"
        >
          <Plus className="mr-2 h-5 w-5" />
          {t("addExpense")}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-6">
          <p className="text-sm text-muted-foreground">
            {language === "ne" ? "यो महिनाको खर्च" : "This Month"}
          </p>
          <p className="mt-2 text-3xl font-bold text-red-600">
            रू {thisMonthTotal.toLocaleString()}
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-muted-foreground">
            {language === "ne" ? "गत महिना" : "Last Month"}
          </p>
          <p className="mt-2 text-3xl font-bold">
            रू {lastMonthTotal.toLocaleString()}
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-muted-foreground">
            {language === "ne" ? "मुख्य श्रेणी" : "Top Category"}
          </p>
          <p className="mt-2 text-3xl font-bold text-primary">
            {Object.entries(categoryTotals)
              .sort((a, b) => b[1] - a[1])[0]?.[0] || t("other")}
          </p>
        </Card>
      </div>

      <div className="grid gap-4">
        {expenses.length === 0 ? (
          <Card className="p-12 text-center text-muted-foreground">{t("noRecords")}</Card>
        ) : (
          expenses.map((expense) => (
            <Card key={expense.id} className="p-6 hover-elevate" data-testid={`card-expense-${expense.id}`}>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-md bg-muted">
                    <Receipt className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className={categoryColors[expense.category] ?? categoryColors.other}>
                        {t(expense.category)}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {new Date(expense.expenseDate).toLocaleDateString()}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ({language === "ne" ? "बि.सं." : "BS"}: {formatBSDate(adToBs(new Date(expense.expenseDate)), language)})
                      </span>
                    </div>
                    <p className="text-base">{expense.description}</p>
                    {expense.notes && (
                      <p className="text-xs text-muted-foreground">{expense.notes}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-2xl font-bold text-red-600 tabular-nums">
                    रू {Number(expense.amount).toLocaleString()}
                  </p>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">{t("addExpense")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(handleSubmit)}>
            <div className="grid gap-6 py-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="expenseDate" className="text-base">
                    {t("date")} *
                  </Label>
                  <BSDatePicker
                    value={
                      form.watch("expenseDate")
                        ? (form.watch("expenseDate") instanceof Date
                            ? form.watch("expenseDate")
                            : new Date(form.watch("expenseDate")))
                        : new Date()
                    }
                    onChange={(date) => form.setValue("expenseDate", date || new Date())}
                    placeholder={t("date")}
                    calendarMode="both"
                    className="h-12"
                  />
                  {form.formState.errors.expenseDate && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.expenseDate.message?.toString()}
                    </p>
                  )}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="category" className="text-base">
                    {t("category")} *
                  </Label>
                  <Select
                    value={form.watch("category")}
                    onValueChange={(value) => form.setValue("category", value)}
                  >
                    <SelectTrigger id="category" className="h-12" data-testid="select-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rent">{t("rent")}</SelectItem>
                      <SelectItem value="salary">{t("salary")}</SelectItem>
                      <SelectItem value="transport">{t("transport")}</SelectItem>
                      <SelectItem value="utilities">{t("utilities")}</SelectItem>
                      <SelectItem value="other">{t("other")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="amount" className="text-base">
                  {t("amount")} *
                </Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0"
                  step="0.01"
                  className="h-12"
                  data-testid="input-amount"
                  {...form.register("amount")}
                />
                {form.formState.errors.amount && (
                  <p className="text-sm text-destructive">{form.formState.errors.amount.message}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description" className="text-base">
                  {t("description")} *
                </Label>
                <Input
                  id="description"
                  placeholder={t("description")}
                  className="h-12"
                  data-testid="input-description"
                  {...form.register("description")}
                />
                {form.formState.errors.description && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.description.message}
                  </p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="notes" className="text-base">
                  {t("notes")}
                </Label>
                <Textarea
                  id="notes"
                  placeholder={t("notes")}
                  rows={3}
                  data-testid="input-notes"
                  {...form.register("notes")}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddDialogOpen(false)}
                data-testid="button-cancel"
              >
                {t("cancel")}
              </Button>
              <Button type="submit" data-testid="button-save" disabled={createExpense.isPending}>
                {createExpense.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {t("save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

