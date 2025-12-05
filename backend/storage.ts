import {
  type Party,
  type InsertParty,
  type Item,
  type InsertItem,
  type Transaction,
  type InsertTransaction,
  type TransactionItem,
  type InsertTransactionItem,
  type Payment,
  type InsertPayment,
  type Expense,
  type InsertExpense,
  type User,
  type InsertUser,
  type Organization,
  type InsertOrganization,
  type UserOrganization,
  type InsertUserOrganization,
} from "@shared/schema";
import type {
  DashboardKPIResponse,
  PartyLedgerEntry,
  PartyLedgerResponse,
  ReportsOverview,
} from "@shared/types";
import { randomUUID } from "crypto";

type TransactionFilters = {
  type?: Transaction["type"];
  partyId?: string;
  startDate?: Date;
  endDate?: Date;
};

type PaymentFilters = {
  type?: Payment["type"];
  partyId?: string;
  startDate?: Date;
  endDate?: Date;
};

type ExpenseFilters = {
  category?: string;
  startDate?: Date;
  endDate?: Date;
};

export interface IStorage {
  // Parties
  getParties(): Promise<Party[]>;
  getParty(id: string): Promise<Party | undefined>;
  createParty(party: InsertParty): Promise<Party>;
  updateParty(id: string, party: Partial<InsertParty>): Promise<Party | undefined>;
  deleteParty(id: string): Promise<boolean>;
  
  // Items
  getItems(): Promise<Item[]>;
  getItem(id: string): Promise<Item | undefined>;
  createItem(item: InsertItem): Promise<Item>;
  updateItem(id: string, item: Partial<InsertItem>): Promise<Item | undefined>;
  deleteItem(id: string): Promise<boolean>;
  getLowStockItems(): Promise<Item[]>;
  
  // Transactions
  getTransactions(filters?: TransactionFilters): Promise<Transaction[]>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction, items: InsertTransactionItem[]): Promise<Transaction>;
  updateTransaction(id: string, transaction: Partial<InsertTransaction>): Promise<Transaction | undefined>;
  deleteTransaction(id: string): Promise<boolean>;
  getTransactionItems(transactionId: string): Promise<TransactionItem[]>;
  
  // Payments
  getPayments(filters?: PaymentFilters): Promise<Payment[]>;
  getPayment(id: string): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, payment: Partial<InsertPayment>): Promise<Payment | undefined>;
  deletePayment(id: string): Promise<boolean>;
  
  // Expenses
  getExpenses(filters?: ExpenseFilters): Promise<Expense[]>;
  getExpense(id: string): Promise<Expense | undefined>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  updateExpense(id: string, expense: Partial<InsertExpense>): Promise<Expense | undefined>;
  deleteExpense(id: string): Promise<boolean>;
  
  // Reports & Analytics
  getPartyBalance(partyId: string): Promise<number>;
  getPartyLedger(partyId: string): Promise<PartyLedgerResponse>;
  getReportsOverview(startDate?: Date, endDate?: Date): Promise<ReportsOverview>;
  getDashboardKPIs(startDate?: Date, endDate?: Date): Promise<DashboardKPIResponse>;
  
  // Users & Organizations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser & { passwordHash: string }): Promise<User>;
  getOrganization(id: string): Promise<Organization | undefined>;
  createOrganization(org: InsertOrganization): Promise<Organization>;
  getUserOrganizations(userId: string): Promise<UserOrganization[]>;
  createUserOrganization(relation: InsertUserOrganization): Promise<UserOrganization>;
}

export class MemStorage implements IStorage {
  private parties: Map<string, Party>;
  private items: Map<string, Item>;
  private transactions: Map<string, Transaction>;
  private transactionItems: Map<string, TransactionItem>;
  private payments: Map<string, Payment>;
  private expenses: Map<string, Expense>;
  private users: Map<string, User>;
  private organizations: Map<string, Organization>;
  private userOrganizations: Map<string, UserOrganization>;

  constructor() {
    this.parties = new Map();
    this.items = new Map();
    this.transactions = new Map();
    this.transactionItems = new Map();
    this.payments = new Map();
    this.expenses = new Map();
    this.users = new Map();
    this.organizations = new Map();
    this.userOrganizations = new Map();
    
    // Add sample data for demonstration
    this.initializeSampleData();
  }

  private toNumber(value: string | number | undefined): number {
    if (typeof value === "number") return value;
    if (!value) return 0;
    const parsed = parseFloat(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  private filterByDateRange<T>(
    items: T[],
    getDate: (item: T) => Date | undefined,
    startDate?: Date,
    endDate?: Date,
  ) {
    if (!startDate && !endDate) return items;
    return items.filter((item) => {
      const itemDate = getDate(item);
      if (!itemDate) return false;
      if (startDate && itemDate < startDate) return false;
      if (endDate && itemDate > endDate) return false;
      return true;
    });
  }

  private getPartyName(partyId: string) {
    return this.parties.get(partyId)?.name ?? "Unknown Party";
  }

  private initializeSampleData() {
    // Sample parties
    const party1: Party = {
      id: "1",
      name: "राम व्यापार",
      type: "customer",
      phone: "9841234567",
      panVat: "",
      address: "काठमाडौं",
      openingBalance: "0",
      creditLimit: "100000",
      createdAt: new Date("2025-01-01"),
    };
    const party2: Party = {
      id: "2",
      name: "श्याम सप्लायर्स",
      type: "supplier",
      phone: "9851234567",
      panVat: "123456789",
      address: "ललितपुर",
      openingBalance: "0",
      creditLimit: "200000",
      createdAt: new Date("2025-01-01"),
    };
    const party3: Party = {
      id: "3",
      name: "गीता होलसेल",
      type: "both",
      phone: "9861234567",
      panVat: "",
      address: "भक्तपुर",
      openingBalance: "0",
      creditLimit: "150000",
      createdAt: new Date("2025-01-01"),
    };
    this.parties.set(party1.id, party1);
    this.parties.set(party2.id, party2);
    this.parties.set(party3.id, party3);

    // Sample items
    const item1: Item = {
      id: "1",
      name: "चामल (Rice)",
      unit: "kg",
      currentStock: "150.5",
      purchaseRate: "65",
      saleRate: "75",
      reorderLevel: "100",
      createdAt: new Date("2025-01-01"),
    };
    const item2: Item = {
      id: "2",
      name: "दाल (Lentils)",
      unit: "kg",
      currentStock: "45.2",
      purchaseRate: "120",
      saleRate: "140",
      reorderLevel: "50",
      createdAt: new Date("2025-01-01"),
    };
    const item3: Item = {
      id: "3",
      name: "तेल (Oil)",
      unit: "liter",
      currentStock: "25.0",
      purchaseRate: "200",
      saleRate: "230",
      reorderLevel: "30",
      createdAt: new Date("2025-01-01"),
    };
    this.items.set(item1.id, item1);
    this.items.set(item2.id, item2);
    this.items.set(item3.id, item3);

    const sampleTransactions: {
      transaction: InsertTransaction;
      items: InsertTransactionItem[];
    }[] = [
      {
        transaction: {
          type: "sale",
          partyId: party1.id,
          transactionDate: new Date("2025-02-02"),
          subtotal: "18000",
          discount: "500",
          taxAmount: "2275",
          totalAmount: "19775",
          paymentStatus: "partial",
          notes: "Credit sale - grocery Wholesale",
        },
        items: [
          { itemId: item1.id, quantity: "80", rate: "75", amount: "6000" },
          { itemId: item2.id, quantity: "60", rate: "140", amount: "8400" },
          { itemId: item3.id, quantity: "15", rate: "230", amount: "3450" },
        ],
      },
      {
        transaction: {
          type: "purchase",
          partyId: party2.id,
          transactionDate: new Date("2025-01-28"),
          subtotal: "22000",
          discount: "0",
          taxAmount: "2860",
          totalAmount: "24860",
          paymentStatus: "paid",
          notes: "Monthly stock replenishment",
        },
        items: [
          { itemId: item1.id, quantity: "100", rate: "65", amount: "6500" },
          { itemId: item2.id, quantity: "50", rate: "120", amount: "6000" },
          { itemId: item3.id, quantity: "40", rate: "200", amount: "8000" },
        ],
      },
      {
        transaction: {
          type: "sale",
          partyId: party3.id,
          transactionDate: new Date("2025-01-25"),
          subtotal: "13200",
          discount: "0",
          taxAmount: "1716",
          totalAmount: "14916",
          paymentStatus: "unpaid",
          notes: "Invoice due in 15 days",
        },
        items: [
          { itemId: item2.id, quantity: "40", rate: "140", amount: "5600" },
          { itemId: item3.id, quantity: "20", rate: "230", amount: "4600" },
        ],
      },
    ];

    sampleTransactions.forEach((entry) => {
      void this.createTransaction(entry.transaction, entry.items);
    });

    const samplePayments: InsertPayment[] = [
      {
        type: "received",
        partyId: party1.id,
        amount: "12000",
        paymentMethod: "cash",
        paymentDate: new Date("2025-02-05"),
        reference: "RCV-120",
        notes: "Partial settlement for invoice",
      },
      {
        type: "paid",
        partyId: party2.id,
        amount: "20000",
        paymentMethod: "bank",
        paymentDate: new Date("2025-01-30"),
        reference: "NEPALBANK-8831",
        notes: "Payment for purchase order",
      },
      {
        type: "received",
        partyId: party3.id,
        amount: "6000",
        paymentMethod: "cheque",
        paymentDate: new Date("2025-02-07"),
        reference: "CHQ-7781",
        notes: "Cheque deposited",
      },
    ];
    samplePayments.forEach((payment) => {
      void this.createPayment(payment);
    });

    const sampleExpenses: InsertExpense[] = [
      {
        category: "rent",
        amount: "25000",
        expenseDate: new Date("2025-02-01"),
        description: "Warehouse rent - February",
        notes: "",
      },
      {
        category: "salary",
        amount: "42000",
        expenseDate: new Date("2025-01-31"),
        description: "Staff salaries",
        notes: "",
      },
      {
        category: "transport",
        amount: "6500",
        expenseDate: new Date("2025-02-04"),
        description: "Goods delivery to retailers",
        notes: "",
      },
      {
        category: "utilities",
        amount: "3800",
        expenseDate: new Date("2025-01-27"),
        description: "Electricity & water",
        notes: "",
      },
    ];

    sampleExpenses.forEach((expense) => {
      void this.createExpense(expense);
    });
  }

  // Parties
  async getParties(): Promise<Party[]> {
    return Array.from(this.parties.values());
  }

  async getParty(id: string): Promise<Party | undefined> {
    return this.parties.get(id);
  }

  async createParty(insertParty: InsertParty): Promise<Party> {
    const id = randomUUID();
    const party: Party = {
      ...insertParty,
      id,
      createdAt: new Date(),
    };
    this.parties.set(id, party);
    return party;
  }

  async updateParty(id: string, updates: Partial<InsertParty>): Promise<Party | undefined> {
    const party = this.parties.get(id);
    if (!party) return undefined;
    
    const updated = { ...party, ...updates };
    this.parties.set(id, updated);
    return updated;
  }

  async deleteParty(id: string): Promise<boolean> {
    return this.parties.delete(id);
  }

  // Items
  async getItems(): Promise<Item[]> {
    return Array.from(this.items.values());
  }

  async getItem(id: string): Promise<Item | undefined> {
    return this.items.get(id);
  }

  async createItem(insertItem: InsertItem): Promise<Item> {
    const id = randomUUID();
    const item: Item = {
      ...insertItem,
      id,
      createdAt: new Date(),
    };
    this.items.set(id, item);
    return item;
  }

  async updateItem(id: string, updates: Partial<InsertItem>): Promise<Item | undefined> {
    const item = this.items.get(id);
    if (!item) return undefined;
    
    const updated = { ...item, ...updates };
    this.items.set(id, updated);
    return updated;
  }

  async deleteItem(id: string): Promise<boolean> {
    return this.items.delete(id);
  }

  async getLowStockItems(): Promise<Item[]> {
    const items = Array.from(this.items.values());
    return items.filter((item) => {
      const currentStock = parseFloat(item.currentStock);
      const reorderLevel = parseFloat(item.reorderLevel);
      return currentStock <= reorderLevel;
    });
  }

  // Transactions
  async getTransactions(filters: TransactionFilters = {}): Promise<Transaction[]> {
    let transactions = Array.from(this.transactions.values());
    if (filters.type) {
      transactions = transactions.filter((t) => t.type === filters.type);
    }
    if (filters.partyId) {
      transactions = transactions.filter((t) => t.partyId === filters.partyId);
    }
    transactions = this.filterByDateRange(
      transactions,
      (transaction) => transaction.transactionDate,
      filters.startDate,
      filters.endDate,
    );
    return transactions.sort(
      (a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime(),
    );
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async createTransaction(
    insertTransaction: InsertTransaction,
    items: InsertTransactionItem[]
  ): Promise<Transaction> {
    const id = randomUUID();
    const transaction: Transaction = {
      ...insertTransaction,
      id,
      createdAt: new Date(),
    };
    this.transactions.set(id, transaction);

    // Create transaction items and update inventory
    for (const item of items) {
      const transactionItem: TransactionItem = {
        ...item,
        id: randomUUID(),
        transactionId: id,
      };
      this.transactionItems.set(transactionItem.id, transactionItem);

      // Update inventory
      const inventoryItem = this.items.get(item.itemId);
      if (inventoryItem) {
        const currentStock = parseFloat(inventoryItem.currentStock);
        const quantity = parseFloat(item.quantity);
        const newStock = transaction.type === "sale" 
          ? currentStock - quantity 
          : currentStock + quantity;
        inventoryItem.currentStock = newStock.toString();
        this.items.set(inventoryItem.id, inventoryItem);
      }
    }

    return transaction;
  }

  async getTransactionItems(transactionId: string): Promise<TransactionItem[]> {
    return Array.from(this.transactionItems.values()).filter(
      (item) => item.transactionId === transactionId
    );
  }

  async updateTransaction(id: string, updates: Partial<InsertTransaction>): Promise<Transaction | undefined> {
    const transaction = this.transactions.get(id);
    if (!transaction) return undefined;
    
    const updated = { ...transaction, ...updates };
    this.transactions.set(id, updated);
    return updated;
  }

  async deleteTransaction(id: string): Promise<boolean> {
    const transaction = this.transactions.get(id);
    if (!transaction) return false;

    // Delete transaction items
    const items = await this.getTransactionItems(id);
    for (const item of items) {
      this.transactionItems.delete(item.id);
    }

    // Revert inventory changes if needed
    for (const item of items) {
      const inventoryItem = this.items.get(item.itemId);
      if (inventoryItem) {
        const currentStock = parseFloat(inventoryItem.currentStock);
        const quantity = parseFloat(item.quantity);
        // Reverse the inventory change (add back for sales, subtract for purchases)
        const newStock = transaction.type === "sale" 
          ? currentStock + quantity 
          : currentStock - quantity;
        inventoryItem.currentStock = newStock.toString();
        this.items.set(inventoryItem.id, inventoryItem);
      }
    }

    return this.transactions.delete(id);
  }

  // Payments
  async getPayments(filters: PaymentFilters = {}): Promise<Payment[]> {
    let payments = Array.from(this.payments.values());
    if (filters.type) {
      payments = payments.filter((p) => p.type === filters.type);
    }
    if (filters.partyId) {
      payments = payments.filter((p) => p.partyId === filters.partyId);
    }
    payments = this.filterByDateRange(
      payments,
      (payment) => payment.paymentDate,
      filters.startDate,
      filters.endDate,
    );
    return payments.sort(
      (a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime(),
    );
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.payments.get(id);
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = {
      ...insertPayment,
      id,
      createdAt: new Date(),
    };
    this.payments.set(id, payment);
    return payment;
  }

  async updatePayment(id: string, updates: Partial<InsertPayment>): Promise<Payment | undefined> {
    const payment = this.payments.get(id);
    if (!payment) return undefined;
    
    const updated = { ...payment, ...updates };
    this.payments.set(id, updated);
    return updated;
  }

  async deletePayment(id: string): Promise<boolean> {
    return this.payments.delete(id);
  }

  // Expenses
  async getExpenses(filters: ExpenseFilters = {}): Promise<Expense[]> {
    let expenses = Array.from(this.expenses.values());
    if (filters.category) {
      expenses = expenses.filter((expense) => expense.category === filters.category);
    }
    expenses = this.filterByDateRange(
      expenses,
      (expense) => expense.expenseDate,
      filters.startDate,
      filters.endDate,
    );
    return expenses.sort(
      (a, b) => new Date(b.expenseDate).getTime() - new Date(a.expenseDate).getTime(),
    );
  }

  async getExpense(id: string): Promise<Expense | undefined> {
    return this.expenses.get(id);
  }

  async createExpense(insertExpense: InsertExpense): Promise<Expense> {
    const id = randomUUID();
    const expense: Expense = {
      ...insertExpense,
      id,
      createdAt: new Date(),
    };
    this.expenses.set(id, expense);
    return expense;
  }

  async updateExpense(id: string, updates: Partial<InsertExpense>): Promise<Expense | undefined> {
    const expense = this.expenses.get(id);
    if (!expense) return undefined;
    
    const updated = { ...expense, ...updates };
    this.expenses.set(id, updated);
    return updated;
  }

  async deleteExpense(id: string): Promise<boolean> {
    return this.expenses.delete(id);
  }

  // Reports & Analytics
  async getPartyBalance(partyId: string): Promise<number> {
    const party = await this.getParty(partyId);
    if (!party) return 0;

    let balance = this.toNumber(party.openingBalance);

    const sales = await this.getTransactions({ type: "sale", partyId });
    balance += sales.reduce((sum, t) => sum + this.toNumber(t.totalAmount), 0);

    const purchases = await this.getTransactions({ type: "purchase", partyId });
    balance -= purchases.reduce((sum, t) => sum + this.toNumber(t.totalAmount), 0);

    const paymentsReceived = await this.getPayments({ type: "received", partyId });
    balance -= paymentsReceived.reduce((sum, p) => sum + this.toNumber(p.amount), 0);

    const paymentsMade = await this.getPayments({ type: "paid", partyId });
    balance += paymentsMade.reduce((sum, p) => sum + this.toNumber(p.amount), 0);

    return balance;
  }

  async getDashboardKPIs(startDate?: Date, endDate?: Date): Promise<DashboardKPIResponse> {
    const dateFilters = { startDate, endDate };
    const sales = await this.getTransactions({ ...dateFilters, type: "sale" });
    const purchases = await this.getTransactions({ ...dateFilters, type: "purchase" });
    const paymentsReceived = await this.getPayments({ ...dateFilters, type: "received" });
    const paymentsMade = await this.getPayments({ ...dateFilters, type: "paid" });
    const expenses = await this.getExpenses(dateFilters);

    const totalSales = sales.reduce((sum, t) => sum + this.toNumber(t.totalAmount), 0);
    const totalPurchases = purchases.reduce((sum, t) => sum + this.toNumber(t.totalAmount), 0);
    const totalCashIn = paymentsReceived.reduce((sum, p) => sum + this.toNumber(p.amount), 0);
    const totalCashOut = paymentsMade.reduce((sum, p) => sum + this.toNumber(p.amount), 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + this.toNumber(e.amount), 0);

    const overdueInvoices = sales.filter((txn) => txn.paymentStatus !== "paid");
    const overdueSummary = {
      count: overdueInvoices.length,
      total: overdueInvoices.reduce((sum, txn) => sum + this.toNumber(txn.totalAmount), 0),
    };

    type TrendEntry = {
      label: string;
      sales: number;
      purchases: number;
      timestamp: number;
    };

    const trendMap = new Map<string, TrendEntry>();
    const pushToTrend = (date: Date, type: "sale" | "purchase", amount: number) => {
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const entry = trendMap.get(key) ?? {
        label: date.toLocaleString("en-US", { month: "short" }),
        sales: 0,
        purchases: 0,
        timestamp: new Date(date.getFullYear(), date.getMonth(), 1).getTime(),
      };
      if (type === "sale") {
        entry.sales += amount;
      } else {
        entry.purchases += amount;
      }
      trendMap.set(key, entry);
    };

    sales.forEach((txn) => pushToTrend(new Date(txn.transactionDate), "sale", this.toNumber(txn.totalAmount)));
    purchases.forEach((txn) =>
      pushToTrend(new Date(txn.transactionDate), "purchase", this.toNumber(txn.totalAmount)),
    );

    const salesTrend = Array.from(trendMap.values())
      .sort((a, b) => a.timestamp - b.timestamp)
      .slice(-6)
      .map(({ timestamp, ...rest }) => rest);

    const expenseBreakdownMap = new Map<string, number>();
    expenses.forEach((expense) => {
      expenseBreakdownMap.set(
        expense.category,
        (expenseBreakdownMap.get(expense.category) ?? 0) + this.toNumber(expense.amount),
      );
    });
    const expenseBreakdown = Array.from(expenseBreakdownMap.entries()).map(([category, amount]) => ({
      category,
      amount,
    }));

    const parties = await this.getParties();
    let totalReceivables = 0;
    let totalPayables = 0;

    for (const party of parties) {
      const balance = await this.getPartyBalance(party.id);
      if (balance > 0) {
        totalReceivables += balance;
      } else if (balance < 0) {
        totalPayables += Math.abs(balance);
      }
    }

    return {
      netSales: totalSales,
      profitLoss: totalSales - totalPurchases - totalExpenses,
      receivables: totalReceivables,
      payables: totalPayables,
      cashIn: totalCashIn,
      cashOut: totalCashOut,
      totalExpenses,
      salesTrend,
      expenseBreakdown,
      creditStatus: [
        { label: "Receivable", value: totalReceivables },
        { label: "Payable", value: totalPayables },
      ],
      overdueInvoices: overdueSummary,
    };
  }

  async getPartyLedger(partyId: string): Promise<PartyLedgerResponse> {
    const party = await this.getParty(partyId);
    if (!party) {
      throw new Error("Party not found");
    }

    const ledgerTransactions = await this.getTransactions({ partyId });
    const ledgerPayments = await this.getPayments({ partyId });

    const events: Array<Omit<PartyLedgerEntry, "balanceAfter" | "date"> & { timestamp: Date }> = [];

    for (const txn of ledgerTransactions) {
      const amount = this.toNumber(txn.totalAmount);
      events.push({
        id: txn.id,
        type: txn.type,
        direction: txn.type === "sale" ? "debit" : "credit",
        reference: `TXN-${txn.id.slice(0, 6).toUpperCase()}`,
        description: txn.type === "sale" ? "Sales Invoice" : "Purchase Bill",
        amount,
        timestamp: new Date(txn.transactionDate),
      });
    }

    for (const payment of ledgerPayments) {
      const amount = this.toNumber(payment.amount);
      events.push({
        id: payment.id,
        type: "payment",
        direction: payment.type === "received" ? "credit" : "debit",
        reference: payment.reference || `PAY-${payment.id.slice(0, 6).toUpperCase()}`,
        description: payment.type === "received" ? "Payment Received" : "Payment Made",
        amount,
        timestamp: new Date(payment.paymentDate),
      });
    }

    events.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    const entries: PartyLedgerEntry[] = [];
    let runningBalance = this.toNumber(party.openingBalance);

    for (const event of events) {
      runningBalance += event.direction === "debit" ? event.amount : -event.amount;
      entries.push({
        id: event.id,
        type: event.type,
        direction: event.direction,
        reference: event.reference,
        description: event.description,
        amount: event.amount,
        date: event.timestamp.toISOString(),
        balanceAfter: runningBalance,
      });
    }

    return {
      party,
      balance: runningBalance,
      entries,
    };
  }

  async getReportsOverview(startDate?: Date, endDate?: Date): Promise<ReportsOverview> {
    const dateFilters = { startDate, endDate };
    const sales = await this.getTransactions({ ...dateFilters, type: "sale" });
    const purchases = await this.getTransactions({ ...dateFilters, type: "purchase" });
    const expenses = await this.getExpenses(dateFilters);
    const paymentsReceived = await this.getPayments({ ...dateFilters, type: "received" });
    const paymentsPaid = await this.getPayments({ ...dateFilters, type: "paid" });

    const income = sales.reduce((sum, txn) => sum + this.toNumber(txn.totalAmount), 0);
    const directExpenses = purchases.reduce((sum, txn) => sum + this.toNumber(txn.totalAmount), 0);
    const overheads = expenses.reduce((sum, exp) => sum + this.toNumber(exp.amount), 0);
    const netProfit = income - directExpenses - overheads;

    const parties = await this.getParties();
    const partyBalances = await Promise.all(
      parties.map(async (party) => ({
        partyId: party.id,
        name: party.name,
        balance: await this.getPartyBalance(party.id),
      })),
    );

    const expenseBreakdownMap = new Map<string, number>();
    expenses.forEach((expense) => {
      expenseBreakdownMap.set(
        expense.category,
        (expenseBreakdownMap.get(expense.category) ?? 0) + this.toNumber(expense.amount),
      );
    });

    const toReportRow = (txn: Transaction): ReportsOverview["salesRegister"][number] => ({
      id: txn.id,
      partyId: txn.partyId,
      partyName: this.getPartyName(txn.partyId),
      type: txn.type,
      transactionDate: txn.transactionDate.toISOString(),
      totalAmount: this.toNumber(txn.totalAmount),
      paymentStatus: txn.paymentStatus,
    });

    return {
      profitLoss: {
        income,
        expenses: directExpenses + overheads,
        net: netProfit,
      },
      cashFlow: {
        cashIn: paymentsReceived.reduce((sum, p) => sum + this.toNumber(p.amount), 0),
        cashOut: paymentsPaid.reduce((sum, p) => sum + this.toNumber(p.amount), 0),
        net:
          paymentsReceived.reduce((sum, p) => sum + this.toNumber(p.amount), 0) -
          paymentsPaid.reduce((sum, p) => sum + this.toNumber(p.amount), 0),
      },
      partyBalances,
      salesRegister: sales.map(toReportRow),
      purchaseRegister: purchases.map(toReportRow),
      expenseBreakdown: Array.from(expenseBreakdownMap.entries()).map(([category, amount]) => ({
        category,
        amount,
      })),
    };
  }

  // Users & Organizations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.email === email);
  }

  async createUser(userData: InsertUser & { passwordHash: string }): Promise<User> {
    const id = randomUUID();
    const user: User = {
      id,
      email: userData.email,
      passwordHash: userData.passwordHash,
      name: userData.name,
      phone: userData.phone || null,
      role: userData.role || "user",
      isActive: userData.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getOrganization(id: string): Promise<Organization | undefined> {
    return this.organizations.get(id);
  }

  async createOrganization(orgData: InsertOrganization): Promise<Organization> {
    const id = randomUUID();
    const org: Organization = {
      id,
      name: orgData.name,
      email: orgData.email || null,
      phone: orgData.phone || null,
      address: orgData.address || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.organizations.set(id, org);
    return org;
  }

  async getUserOrganizations(userId: string): Promise<UserOrganization[]> {
    return Array.from(this.userOrganizations.values()).filter(uo => uo.userId === userId);
  }

  async createUserOrganization(relationData: InsertUserOrganization): Promise<UserOrganization> {
    const id = randomUUID();
    const relation: UserOrganization = {
      id,
      userId: relationData.userId,
      organizationId: relationData.organizationId,
      role: relationData.role || "member",
      createdAt: new Date(),
    };
    this.userOrganizations.set(id, relation);
    return relation;
  }
}

export const storage = new MemStorage();
