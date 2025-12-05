import type { Party, Transaction } from "./schema";

export type SalesTrendPoint = {
  label: string;
  sales: number;
  purchases: number;
};

export type ExpenseBreakdownSlice = {
  category: string;
  amount: number;
};

export type CreditStatusSlice = {
  label: string;
  value: number;
};

export type OverdueInvoiceSummary = {
  count: number;
  total: number;
};

export interface DashboardKPIResponse {
  netSales: number;
  profitLoss: number;
  receivables: number;
  payables: number;
  cashIn: number;
  cashOut: number;
  totalExpenses: number;
  salesTrend: SalesTrendPoint[];
  expenseBreakdown: ExpenseBreakdownSlice[];
  creditStatus: CreditStatusSlice[];
  overdueInvoices: OverdueInvoiceSummary;
}

export type PartyLedgerEntryType = "sale" | "purchase" | "payment";

export interface PartyLedgerEntry {
  id: string;
  type: PartyLedgerEntryType;
  direction: "credit" | "debit";
  reference: string;
  description?: string;
  date: string;
  amount: number;
  balanceAfter: number;
}

export interface PartyLedgerResponse {
  party: Party;
  balance: number;
  entries: PartyLedgerEntry[];
}

export interface ReportTransactionRow {
  id: string;
  partyId: string;
  partyName: string;
  type: Transaction["type"];
  transactionDate: string;
  totalAmount: number;
  paymentStatus: Transaction["paymentStatus"];
}

export interface ReportsOverview {
  profitLoss: {
    income: number;
    expenses: number;
    net: number;
  };
  cashFlow: {
    cashIn: number;
    cashOut: number;
    net: number;
  };
  partyBalances: {
    partyId: string;
    name: string;
    balance: number;
  }[];
  salesRegister: ReportTransactionRow[];
  purchaseRegister: ReportTransactionRow[];
  expenseBreakdown: ExpenseBreakdownSlice[];
}


