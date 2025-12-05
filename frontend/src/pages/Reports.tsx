import { useState, useMemo } from "react";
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { FileText, Download, Printer, TrendingUp, TrendingDown } from "lucide-react";
import { useReportsOverview } from "@/hooks/useApi";
import { Loader2 } from "lucide-react";
import { getCurrentFiscalYear, getFiscalYears, formatFiscalYearRange, type FiscalYear } from "@/lib/fiscalYear";
import { adToBs, formatBSDate } from "@/lib/bsDate";

export default function Reports() {
  const { t, language } = useLanguage();
  const [selectedFiscalYear, setSelectedFiscalYear] = useState<FiscalYear | null>(getCurrentFiscalYear());
  const fiscalYears = useMemo(() => getFiscalYears(10), []);
  
  const { data: reports, isLoading } = useReportsOverview(
    selectedFiscalYear?.startDate,
    selectedFiscalYear?.endDate
  );

  if (isLoading || !reports) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const positiveBalances = reports.partyBalances.filter((balance) => balance.balance > 0);
  const negativeBalances = reports.partyBalances.filter((balance) => balance.balance < 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2" data-testid="text-page-title">
            <FileText className="h-7 w-7" />
            {t("reports")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === "ne" ? "व्यवसाय रिपोर्टहरू" : "Business insights and analytics"}
          </p>
        </div>
        <div className="flex flex-col gap-3 md:flex-row">
          <Select
            value={selectedFiscalYear?.year || getCurrentFiscalYear().year}
            onValueChange={(yearStr) => {
              const fy = fiscalYears.find((fy) => fy.year === yearStr);
              if (fy) setSelectedFiscalYear(fy);
            }}
          >
            <SelectTrigger className="min-h-12 w-full md:w-64">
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
          <Button variant="outline" size="lg" className="min-h-12" data-testid="button-export">
            <Download className="mr-2 h-5 w-5" />
            {t("export")}
          </Button>
          <Button variant="outline" size="lg" className="min-h-12" data-testid="button-print">
            <Printer className="mr-2 h-5 w-5" />
            {t("print")}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingUp className="h-4 w-4 text-green-600" />
            {t("profitLossStatement")}
          </div>
          <p className="text-3xl font-bold text-green-600">
            रू {reports.profitLoss.net.toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground">
            {language === "ne"
              ? `आम्दानी: रू ${reports.profitLoss.income.toLocaleString()} · खर्च: रू ${reports.profitLoss.expenses.toLocaleString()}`
              : `Income: रू ${reports.profitLoss.income.toLocaleString()} · Expenses: रू ${reports.profitLoss.expenses.toLocaleString()}`}
          </p>
        </Card>
        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingDown className="h-4 w-4 text-amber-600" />
            {language === "ne" ? "नगद प्रवाह" : "Cash Flow"}
          </div>
          <p className="text-3xl font-bold text-primary">
            रू {reports.cashFlow.net.toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground">
            {language === "ne"
              ? `जम्मा: रू ${reports.cashFlow.cashIn.toLocaleString()} · खर्च: रू ${reports.cashFlow.cashOut.toLocaleString()}`
              : `In: रू ${reports.cashFlow.cashIn.toLocaleString()} · Out: रू ${reports.cashFlow.cashOut.toLocaleString()}`}
          </p>
        </Card>
        <Card className="p-6 space-y-3">
          <p className="text-sm text-muted-foreground">
            {language === "ne" ? "मुख्य खर्च श्रेणी" : "Top Expense Categories"}
          </p>
          <ul className="space-y-2 text-sm">
            {reports.expenseBreakdown.slice(0, 3).map((slice) => (
              <li key={slice.category} className="flex items-center justify-between">
                <span>{t(slice.category)}</span>
                <span className="font-semibold tabular-nums">
                  रू {slice.amount.toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="p-6">
        <Tabs defaultValue="sales">
          <TabsList>
            <TabsTrigger value="sales" data-testid="tab-sales-register">
              {t("salesRegister")}
            </TabsTrigger>
            <TabsTrigger value="purchases" data-testid="tab-purchase-register">
              {t("purchaseRegister")}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="sales" className="mt-6">
            <div className="space-y-3">
              {reports.salesRegister.length === 0 ? (
                <p className="rounded-md border border-dashed p-6 text-center text-muted-foreground">
                  {t("noRecords")}
                </p>
              ) : (
                reports.salesRegister.slice(0, 6).map((row) => (
                  <div
                    key={row.id}
                    className="flex items-center justify-between rounded-md border p-3 text-sm"
                  >
                    <div>
                      <p className="font-medium">{row.partyName}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(row.transactionDate).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {language === "ne" ? "बि.सं." : "BS"}: {formatBSDate(adToBs(new Date(row.transactionDate)), language)} · {row.paymentStatus}
                      </p>
                    </div>
                    <p className="text-lg font-semibold tabular-nums">रू {row.totalAmount.toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
          </TabsContent>
          <TabsContent value="purchases" className="mt-6">
            <div className="space-y-3">
              {reports.purchaseRegister.length === 0 ? (
                <p className="rounded-md border border-dashed p-6 text-center text-muted-foreground">
                  {t("noRecords")}
                </p>
              ) : (
                reports.purchaseRegister.slice(0, 6).map((row) => (
                  <div
                    key={row.id}
                    className="flex items-center justify-between rounded-md border p-3 text-sm"
                  >
                    <div>
                      <p className="font-medium">{row.partyName}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(row.transactionDate).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {language === "ne" ? "बि.सं." : "BS"}: {formatBSDate(adToBs(new Date(row.transactionDate)), language)} · {row.paymentStatus}
                      </p>
                    </div>
                    <p className="text-lg font-semibold tabular-nums">रू {row.totalAmount.toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h3 className="mb-4 text-base font-semibold">
            {language === "ne" ? "पार्टी लिन बाँकी" : "Party receivables"}
          </h3>
          <div className="space-y-3 text-sm">
            {positiveBalances.length === 0 ? (
              <p className="text-muted-foreground">{t("noRecords")}</p>
            ) : (
              positiveBalances.slice(0, 5).map((balance) => (
                <div key={balance.partyId} className="flex items-center justify-between">
                  <span>{balance.name}</span>
                  <span className="font-semibold text-green-600 tabular-nums">
                    रू {balance.balance.toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
        <Card className="p-6">
          <h3 className="mb-4 text-base font-semibold">
            {language === "ne" ? "पार्टी दिन बाँकी" : "Party payables"}
          </h3>
          <div className="space-y-3 text-sm">
            {negativeBalances.length === 0 ? (
              <p className="text-muted-foreground">{t("noRecords")}</p>
            ) : (
              negativeBalances.slice(0, 5).map((balance) => (
                <div key={balance.partyId} className="flex items-center justify-between">
                  <span>{balance.name}</span>
                  <span className="font-semibold text-red-600 tabular-nums">
                    रू {Math.abs(balance.balance).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}


