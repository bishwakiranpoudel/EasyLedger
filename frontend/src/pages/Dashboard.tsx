import { useLanguage } from "@/contexts/LanguageContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  ShoppingBag,
  Receipt,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  Loader2,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  useDashboardKPIs,
  useLowStockItems,
} from "@/hooks/useApi";
import { useLocation } from "wouter";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  endOfDay,
  startOfDay,
  startOfMonth,
  startOfYear,
  subDays,
} from "date-fns";
import { getCurrentFiscalYear, getFiscalYears, formatFiscalYearRange, type FiscalYear } from "@/lib/fiscalYear";

type TimePeriod = "today" | "last7Days" | "thisMonth" | "thisYear" | "fiscalYear";

const periodRanges: Record<TimePeriod, () => { start: Date; end: Date }> = {
  today: () => {
    const now = new Date();
    return { start: startOfDay(now), end: endOfDay(now) };
  },
  last7Days: () => {
    const end = endOfDay(new Date());
    return { start: startOfDay(subDays(end, 6)), end };
  },
  thisMonth: () => {
    const now = new Date();
    return { start: startOfMonth(now), end: endOfDay(now) };
  },
  thisYear: () => {
    const now = new Date();
    return { start: startOfYear(now), end: endOfDay(now) };
  },
};

const expenseColors = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export default function Dashboard() {
  const { t, language } = useLanguage();
  const [, setLocation] = useLocation();
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("thisMonth");
  const [selectedFiscalYear, setSelectedFiscalYear] = useState<FiscalYear | null>(null);

  const fiscalYears = useMemo(() => getFiscalYears(10), []);

  const selectedRange = useMemo(() => {
    if (timePeriod === "fiscalYear" && selectedFiscalYear) {
      return {
        start: selectedFiscalYear.startDate,
        end: selectedFiscalYear.endDate,
      };
    }
    return periodRanges[timePeriod]();
  }, [timePeriod, selectedFiscalYear]);
  const { data: kpisData, isLoading } = useDashboardKPIs(
    selectedRange.start,
    selectedRange.end,
  );
  const { data: lowStockItems } = useLowStockItems();

  if (isLoading || !kpisData) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const formatCurrency = (amount: number) =>
    `रू ${amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

  const kpis = [
    {
      key: "netSales",
      value: formatCurrency(kpisData.netSales || 0),
      icon: DollarSign,
      color: "text-green-600",
    },
    {
      key: "profitLoss",
      value: formatCurrency(kpisData.profitLoss || 0),
      icon: kpisData.profitLoss >= 0 ? TrendingUp : TrendingDown,
      color: kpisData.profitLoss >= 0 ? "text-green-600" : "text-red-600",
    },
    {
      key: "receivables",
      value: formatCurrency(kpisData.receivables || 0),
      icon: ArrowDown,
      color: "text-amber-600",
    },
    {
      key: "payables",
      value: formatCurrency(kpisData.payables || 0),
      icon: ArrowUp,
      color: "text-red-600",
    },
  ];

  const quickActions = [
    { key: "recordSale", icon: ShoppingCart, variant: "default" as const, path: "/sales" },
    { key: "recordPurchase", icon: ShoppingBag, variant: "secondary" as const, path: "/purchases" },
    { key: "addExpense", icon: Receipt, variant: "secondary" as const, path: "/expenses" },
  ];

  const lowStock = (lowStockItems ?? []).slice(0, 3);
  const overdue = kpisData.overdueInvoices ?? { count: 0, total: 0 };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            {t("dashboard")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === "ne" ? "व्यवसायको समग्र अवस्था" : "Overview of your business"}
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={timePeriod} onValueChange={(value: TimePeriod) => {
            setTimePeriod(value);
            if (value === "fiscalYear" && !selectedFiscalYear) {
              setSelectedFiscalYear(getCurrentFiscalYear());
            }
          }}>
            <SelectTrigger className="min-h-12 w-full md:w-48" data-testid="select-time-period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">{t("today")}</SelectItem>
              <SelectItem value="last7Days">{t("last7Days")}</SelectItem>
              <SelectItem value="thisMonth">{t("thisMonth")}</SelectItem>
              <SelectItem value="thisYear">{t("thisYear")}</SelectItem>
              <SelectItem value="fiscalYear">
                {language === "ne" ? "आर्थिक वर्ष" : "Fiscal Year"}
              </SelectItem>
            </SelectContent>
          </Select>
          {timePeriod === "fiscalYear" && (
            <Select
              value={selectedFiscalYear?.year || getCurrentFiscalYear().year}
              onValueChange={(yearStr) => {
                const fy = fiscalYears.find((fy) => fy.year === yearStr);
                if (fy) setSelectedFiscalYear(fy);
              }}
            >
              <SelectTrigger className="min-h-12 w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {fiscalYears.map((fy) => (
                  <SelectItem key={fy.year} value={fy.year}>
                    {formatFiscalYearRange(fy, language)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {/* Cash Flow Summary */}
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold">{t("cashFlow")}</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{t("cashIn")}</p>
            <p className="text-3xl font-bold text-green-600">{formatCurrency(kpisData.cashIn || 0)}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{t("cashOut")}</p>
            <p className="text-3xl font-bold text-red-600">{formatCurrency(kpisData.cashOut || 0)}</p>
          </div>
        </div>
      </Card>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.key} className="p-6 hover-elevate" data-testid={`card-kpi-${kpi.key}`}>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{t(kpi.key)}</p>
                  <p className="text-2xl font-bold">{kpi.value}</p>
                </div>
                <div className={`rounded-md bg-muted p-3 ${kpi.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold">{t("salesPurchaseTrend")}</h3>
          </div>
          {kpisData.salesTrend.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-md border border-dashed">
              <p className="text-sm text-muted-foreground">
                {language === "ne" ? "डाटा उपलब्ध छैन" : "No transactions for this period"}
              </p>
            </div>
          ) : (
            <ChartContainer
              config={{
                sales: { label: t("sales") },
                purchases: { label: t("purchases") },
              }}
              className="h-64"
            >
              <AreaChart data={kpisData.salesTrend}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stackId="one"
                  stroke="hsl(var(--chart-1))"
                  fill="hsl(var(--chart-1))"
                  fillOpacity={0.2}
                />
                <Area
                  type="monotone"
                  dataKey="purchases"
                  stackId="two"
                  stroke="hsl(var(--chart-2))"
                  fill="hsl(var(--chart-2))"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ChartContainer>
          )}
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold">{t("topExpenses")}</h3>
          </div>
          {kpisData.expenseBreakdown.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-md border border-dashed">
              <p className="text-sm text-muted-foreground">
                {language === "ne" ? "खर्च दर्ता छैन" : "No expenses recorded for this period"}
              </p>
            </div>
          ) : (
            <ChartContainer
              config={Object.fromEntries(
                kpisData.expenseBreakdown.map((slice, idx) => [
                  slice.category,
                  { label: slice.category, color: expenseColors[idx % expenseColors.length] },
                ]),
              )}
              className="h-64"
            >
              <PieChart>
                <Pie
                  data={kpisData.expenseBreakdown}
                  dataKey="amount"
                  nameKey="category"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {kpisData.expenseBreakdown.map((entry, idx) => (
                    <Cell key={entry.category} fill={expenseColors[idx % expenseColors.length]} />
                  ))}
                </Pie>
                <ChartLegend verticalAlign="bottom" content={<ChartLegendContent />} />
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ChartContainer>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold">{t("creditStatus")}</h3>
          </div>
          <ChartContainer
            config={{
              receivables: { label: t("receivables") },
              payables: { label: t("payables") },
            }}
            className="h-64"
          >
            <BarChart data={kpisData.creditStatus}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="hsl(var(--chart-3))" />
            </BarChart>
          </ChartContainer>
          <div className="mt-4 grid grid-cols-2 gap-4 border-t pt-4 text-sm">
            <div>
              <p className="text-muted-foreground">{t("receivables")}</p>
              <p className="text-lg font-semibold text-emerald-600">
                {formatCurrency(kpisData.receivables || 0)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">{t("payables")}</p>
              <p className="text-lg font-semibold text-rose-600">
                {formatCurrency(kpisData.payables || 0)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            {t("alerts")}
          </h3>
          <div className="space-y-4">
            <div className="rounded-md border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-amber-700">{t("lowStock")}</p>
                  <p className="text-sm text-muted-foreground">
                    {lowStockItems && lowStockItems.length > 0
                      ? language === "ne"
                        ? `${lowStockItems.length} सामानहरू स्टकमा कम छन्`
                        : `${lowStockItems.length} items are running low`
                      : language === "ne"
                        ? "सबै स्टक सुरक्षित छ"
                        : "All stocks are healthy"}
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setLocation("/items")} data-testid="button-view-lowStock">
                  {t("view")}
                </Button>
              </div>
              {lowStock.length > 0 && (
                <ul className="mt-3 space-y-1 text-sm">
                  {lowStock.map((item) => (
                    <li key={item.id} className="flex items-center justify-between">
                      <span>{item.name}</span>
                      <span className="tabular-nums text-amber-700">{item.currentStock} {item.unit}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-md border border-red-200 bg-red-50 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-red-700">{t("overduePayments")}</p>
                  <p className="text-sm text-muted-foreground">
                    {language === "ne"
                      ? `${overdue.count} इनभ्वाइस बाँकी`
                      : `${overdue.count} invoices pending`}
                  </p>
                </div>
                <p className="text-lg font-semibold text-red-700">
                  {formatCurrency(overdue.total || 0)}
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold">{t("quickActions")}</h2>
        <div className="flex flex-wrap gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Button
                key={action.key}
                variant={action.variant}
                size="lg"
                className="min-h-12 min-w-48"
                onClick={() => setLocation(action.path)}
                data-testid={`button-${action.key.replace(/([A-Z])/g, "-$1").toLowerCase()}`}
              >
                <Icon className="mr-2 h-5 w-5" />
                {t(action.key)}
              </Button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
