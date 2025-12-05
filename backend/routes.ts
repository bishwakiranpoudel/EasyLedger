import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertPartySchema,
  insertItemSchema,
  insertTransactionSchema,
  insertTransactionItemSchema,
  insertPaymentSchema,
  insertExpenseSchema,
  type Transaction,
  type Payment,
} from "@shared/schema";
import { z } from "zod";
import { log } from "./vite";

const parseDateParam = (value: unknown): Date | undefined => {
  if (!value || typeof value !== "string") return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
};

const coerceDecimalFields = (payload: Record<string, unknown>, fields: string[]) => {
  fields.forEach((field) => {
    if (payload[field] !== undefined && payload[field] !== null) {
      payload[field] = String(payload[field]);
    }
  });
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Parties endpoints
  app.get("/api/parties", async (_req, res) => {
    try {
      const parties = await storage.getParties();
      const enriched = await Promise.all(
        parties.map(async (party) => {
          const [balance, partyTransactions, partyPayments] = await Promise.all([
            storage.getPartyBalance(party.id),
            storage.getTransactions({ partyId: party.id }),
            storage.getPayments({ partyId: party.id }),
          ]);

          const lastTransactionDate = partyTransactions[0]?.transactionDate
            ? new Date(partyTransactions[0].transactionDate).toISOString()
            : undefined;
          const lastPaymentDate = partyPayments[0]?.paymentDate
            ? new Date(partyPayments[0].paymentDate).toISOString()
            : undefined;

          return {
            ...party,
            balance,
            lastTransactionDate,
            lastPaymentDate,
          };
        }),
      );
      res.json(enriched);
    } catch (error) {
      log(`Error fetching parties: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to fetch parties" });
    }
  });

  app.get("/api/parties/:id", async (req, res) => {
    try {
      const party = await storage.getParty(req.params.id);
      if (!party) {
        return res.status(404).json({ error: "Party not found" });
      }
      const balance = await storage.getPartyBalance(req.params.id);
      res.json({ ...party, balance });
    } catch (error) {
      log(`Error fetching party ${req.params.id}: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to fetch party" });
    }
  });

  app.get("/api/parties/:id/ledger", async (req, res) => {
    try {
      const ledger = await storage.getPartyLedger(req.params.id);
      res.json(ledger);
    } catch (error) {
      if (error instanceof Error && error.message === "Party not found") {
        return res.status(404).json({ error: "Party not found" });
      }
      log(`Error fetching party ledger ${req.params.id}: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to fetch party ledger" });
    }
  });

  app.post("/api/parties", async (req, res) => {
    try {
      coerceDecimalFields(req.body, ["openingBalance", "creditLimit"]);
      const data = insertPartySchema.parse(req.body);
      const party = await storage.createParty(data);
      res.status(201).json(party);
    } catch (error) {
      if (error instanceof z.ZodError) {
        log(`Validation error creating party: ${JSON.stringify(error.errors)}`, "error");
        return res.status(400).json({ error: "Invalid party data", details: error.errors });
      }
      log(`Error creating party: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to create party" });
    }
  });

  app.patch("/api/parties/:id", async (req, res) => {
    try {
      coerceDecimalFields(req.body, ["openingBalance", "creditLimit"]);
      const data = insertPartySchema.partial().parse(req.body);
      const party = await storage.updateParty(req.params.id, data);
      if (!party) {
        return res.status(404).json({ error: "Party not found" });
      }
      res.json(party);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid party data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update party" });
    }
  });

  app.delete("/api/parties/:id", async (req, res) => {
    try {
      const success = await storage.deleteParty(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Party not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete party" });
    }
  });

  // Items endpoints
  app.get("/api/items", async (req, res) => {
    try {
      const items = await storage.getItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch items" });
    }
  });

  app.get("/api/items/low-stock", async (req, res) => {
    try {
      const items = await storage.getLowStockItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch low stock items" });
    }
  });

  app.get("/api/items/:id", async (req, res) => {
    try {
      const item = await storage.getItem(req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch item" });
    }
  });

  app.post("/api/items", async (req, res) => {
    try {
      coerceDecimalFields(req.body, ["currentStock", "purchaseRate", "saleRate", "reorderLevel"]);
      const data = insertItemSchema.parse(req.body);
      const item = await storage.createItem(data);
      res.status(201).json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid item data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create item" });
    }
  });

  app.patch("/api/items/:id", async (req, res) => {
    try {
      coerceDecimalFields(req.body, ["currentStock", "purchaseRate", "saleRate", "reorderLevel"]);
      const data = insertItemSchema.partial().parse(req.body);
      const item = await storage.updateItem(req.params.id, data);
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid item data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update item" });
    }
  });

  app.delete("/api/items/:id", async (req, res) => {
    try {
      const success = await storage.deleteItem(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete item" });
    }
  });

  // Transactions endpoints
  app.get("/api/transactions", async (req, res) => {
    try {
      const type = req.query.type as Transaction["type"] | undefined;
      const partyId = req.query.partyId as string | undefined;
      const startDate = parseDateParam(req.query.startDate);
      const endDate = parseDateParam(req.query.endDate);
      const transactions = await storage.getTransactions({
        type,
        partyId,
        startDate,
        endDate,
      });
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  app.get("/api/transactions/:id", async (req, res) => {
    try {
      const transaction = await storage.getTransaction(req.params.id);
      if (!transaction) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      const items = await storage.getTransactionItems(req.params.id);
      res.json({ ...transaction, items });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transaction" });
    }
  });

  app.post("/api/transactions", async (req, res) => {
    try {
      const { items, ...transactionData } = req.body;
      
      const transaction = insertTransactionSchema.parse(transactionData);
      const transactionItems = z.array(insertTransactionItemSchema).parse(items);
      
      const result = await storage.createTransaction(transaction, transactionItems);
      res.status(201).json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid transaction data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create transaction" });
    }
  });

  app.patch("/api/transactions/:id", async (req, res) => {
    try {
      coerceDecimalFields(req.body, ["subtotal", "discount", "taxAmount", "totalAmount"]);
      const data = insertTransactionSchema.partial().parse(req.body);
      const transaction = await storage.updateTransaction(req.params.id, data);
      if (!transaction) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        log(`Validation error updating transaction: ${JSON.stringify(error.errors)}`, "error");
        return res.status(400).json({ error: "Invalid transaction data", details: error.errors });
      }
      log(`Error updating transaction ${req.params.id}: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to update transaction" });
    }
  });

  app.delete("/api/transactions/:id", async (req, res) => {
    try {
      const success = await storage.deleteTransaction(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.status(204).send();
    } catch (error) {
      log(`Error deleting transaction ${req.params.id}: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to delete transaction" });
    }
  });

  // Payments endpoints
  app.get("/api/payments", async (req, res) => {
    try {
      const type = req.query.type as Payment["type"] | undefined;
      const partyId = req.query.partyId as string | undefined;
      const startDate = parseDateParam(req.query.startDate);
      const endDate = parseDateParam(req.query.endDate);
      const payments = await storage.getPayments({
        type,
        partyId,
        startDate,
        endDate,
      });
      res.json(payments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payments" });
    }
  });

  app.get("/api/payments/:id", async (req, res) => {
    try {
      const payment = await storage.getPayment(req.params.id);
      if (!payment) {
        return res.status(404).json({ error: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payment" });
    }
  });

  app.post("/api/payments", async (req, res) => {
    try {
      const data = insertPaymentSchema.parse(req.body);
      const payment = await storage.createPayment(data);
      res.status(201).json(payment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        log(`Validation error creating payment: ${JSON.stringify(error.errors)}`, "error");
        return res.status(400).json({ error: "Invalid payment data", details: error.errors });
      }
      log(`Error creating payment: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to create payment" });
    }
  });

  app.patch("/api/payments/:id", async (req, res) => {
    try {
      const data = insertPaymentSchema.partial().parse(req.body);
      const payment = await storage.updatePayment(req.params.id, data);
      if (!payment) {
        return res.status(404).json({ error: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        log(`Validation error updating payment: ${JSON.stringify(error.errors)}`, "error");
        return res.status(400).json({ error: "Invalid payment data", details: error.errors });
      }
      log(`Error updating payment ${req.params.id}: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to update payment" });
    }
  });

  app.delete("/api/payments/:id", async (req, res) => {
    try {
      const success = await storage.deletePayment(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Payment not found" });
      }
      res.status(204).send();
    } catch (error) {
      log(`Error deleting payment ${req.params.id}: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to delete payment" });
    }
  });

  // Expenses endpoints
  app.get("/api/expenses", async (req, res) => {
    try {
      const category = req.query.category as string | undefined;
      const startDate = parseDateParam(req.query.startDate);
      const endDate = parseDateParam(req.query.endDate);
      const expenses = await storage.getExpenses({
        category,
        startDate,
        endDate,
      });
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch expenses" });
    }
  });

  app.get("/api/expenses/:id", async (req, res) => {
    try {
      const expense = await storage.getExpense(req.params.id);
      if (!expense) {
        return res.status(404).json({ error: "Expense not found" });
      }
      res.json(expense);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch expense" });
    }
  });

  app.post("/api/expenses", async (req, res) => {
    try {
      const data = insertExpenseSchema.parse(req.body);
      const expense = await storage.createExpense(data);
      res.status(201).json(expense);
    } catch (error) {
      if (error instanceof z.ZodError) {
        log(`Validation error creating expense: ${JSON.stringify(error.errors)}`, "error");
        return res.status(400).json({ error: "Invalid expense data", details: error.errors });
      }
      log(`Error creating expense: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to create expense" });
    }
  });

  app.patch("/api/expenses/:id", async (req, res) => {
    try {
      const data = insertExpenseSchema.partial().parse(req.body);
      const expense = await storage.updateExpense(req.params.id, data);
      if (!expense) {
        return res.status(404).json({ error: "Expense not found" });
      }
      res.json(expense);
    } catch (error) {
      if (error instanceof z.ZodError) {
        log(`Validation error updating expense: ${JSON.stringify(error.errors)}`, "error");
        return res.status(400).json({ error: "Invalid expense data", details: error.errors });
      }
      log(`Error updating expense ${req.params.id}: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to update expense" });
    }
  });

  app.delete("/api/expenses/:id", async (req, res) => {
    try {
      const success = await storage.deleteExpense(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Expense not found" });
      }
      res.status(204).send();
    } catch (error) {
      log(`Error deleting expense ${req.params.id}: ${error instanceof Error ? error.message : String(error)}`, "error");
      res.status(500).json({ error: "Failed to delete expense" });
    }
  });

  // Dashboard & Reports endpoints
  app.get("/api/dashboard/kpis", async (req, res) => {
    try {
      const start = parseDateParam(req.query.startDate);
      const end = parseDateParam(req.query.endDate);
      
      const kpis = await storage.getDashboardKPIs(start, end);
      res.json(kpis);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard KPIs" });
    }
  });

  app.get("/api/reports/overview", async (req, res) => {
    try {
      const startDate = parseDateParam(req.query.startDate);
      const endDate = parseDateParam(req.query.endDate);
      const overview = await storage.getReportsOverview(startDate, endDate);
      res.json(overview);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reports overview" });
    }
  });

  app.get("/api/reports/party-balance/:partyId", async (req, res) => {
    try {
      const balance = await storage.getPartyBalance(req.params.partyId);
      res.json({ balance });
    } catch (error) {
      res.status(500).json({ error: "Failed to calculate party balance" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
