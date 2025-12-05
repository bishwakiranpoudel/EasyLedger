// Schema Extensions for Comprehensive Business Features
// This file contains all new tables and field extensions needed for:
// 1. BS Date Support
// 2. Inventory Aging (FIFO batches)
// 3. Expiry Management
// 4. Delivery & Service Charges
// 5. Financial Statements

import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, boolean, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ============================================
// 1. INVENTORY BATCHES (FIFO Tracking & Expiry)
// ============================================
export const inventoryBatches = pgTable("inventory_batches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull(),
  itemId: varchar("item_id").notNull(),
  transactionId: varchar("transaction_id").notNull(), // Purchase transaction
  batchNumber: text("batch_number"), // Optional batch/lot number
  purchaseDate: timestamp("purchase_date").notNull(),
  expiryDate: timestamp("expiry_date"), // Nullable - only for items with expiry
  initialQuantity: decimal("initial_quantity", { precision: 15, scale: 3 }).notNull(),
  remainingQuantity: decimal("remaining_quantity", { precision: 15, scale: 3 }).notNull(),
  purchaseRate: decimal("purchase_rate", { precision: 15, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  orgIdx: index("batches_org_idx").on(table.organizationId),
  itemIdx: index("batches_item_idx").on(table.itemId),
  transactionIdx: index("batches_transaction_idx").on(table.transactionId),
  expiryIdx: index("batches_expiry_idx").on(table.expiryDate),
}));

export const insertInventoryBatchSchema = createInsertSchema(inventoryBatches, {
  purchaseDate: z.coerce.date(),
  expiryDate: z.coerce.date().nullable().optional(),
}).omit({
  id: true,
  organizationId: true,
  createdAt: true,
});

export type InsertInventoryBatch = z.infer<typeof insertInventoryBatchSchema>;
export type InventoryBatch = typeof inventoryBatches.$inferSelect;

// ============================================
// 2. BATCH CONSUMPTION TRACKING (FIFO Sales)
// ============================================
export const batchConsumptions = pgTable("batch_consumptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  batchId: varchar("batch_id").notNull(),
  transactionItemId: varchar("transaction_item_id").notNull(), // Sale transaction item
  quantity: decimal("quantity", { precision: 15, scale: 3 }).notNull(),
  consumedAt: timestamp("consumed_at").notNull().defaultNow(),
}, (table) => ({
  batchIdx: index("consumptions_batch_idx").on(table.batchId),
  transactionItemIdx: index("consumptions_transaction_item_idx").on(table.transactionItemId),
}));

export const insertBatchConsumptionSchema = createInsertSchema(batchConsumptions).omit({
  id: true,
  consumedAt: true,
});

export type InsertBatchConsumption = z.infer<typeof insertBatchConsumptionSchema>;
export type BatchConsumption = typeof batchConsumptions.$inferSelect;

// ============================================
// 3. DELIVERIES (Delivery Notes)
// ============================================
export const deliveries = pgTable("deliveries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull(),
  transactionId: varchar("transaction_id").notNull(), // Related transaction
  deliveryDate: timestamp("delivery_date").notNull(),
  deliveryAddress: text("delivery_address"),
  driverName: text("driver_name"),
  vehicleNumber: text("vehicle_number"),
  contactPhone: text("contact_phone"),
  status: text("status").notNull().default("pending"), // 'pending', 'in_transit', 'delivered', 'cancelled'
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  orgIdx: index("deliveries_org_idx").on(table.organizationId),
  transactionIdx: index("deliveries_transaction_idx").on(table.transactionId),
}));

export const insertDeliverySchema = createInsertSchema(deliveries, {
  deliveryDate: z.coerce.date(),
}).omit({
  id: true,
  organizationId: true,
  createdAt: true,
});

export type InsertDelivery = z.infer<typeof insertDeliverySchema>;
export type Delivery = typeof deliveries.$inferSelect;

// ============================================
// 4. EXPIRY ALERTS (System Alerts)
// ============================================
export const expiryAlerts = pgTable("expiry_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull(),
  batchId: varchar("batch_id").notNull(),
  itemId: varchar("item_id").notNull(),
  alertType: text("alert_type").notNull(), // '30_days', '60_days', '90_days', 'expired'
  expiryDate: timestamp("expiry_date").notNull(),
  daysUntilExpiry: integer("days_until_expiry").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  orgIdx: index("alerts_org_idx").on(table.organizationId),
  batchIdx: index("alerts_batch_idx").on(table.batchId),
  itemIdx: index("alerts_item_idx").on(table.itemId),
  readIdx: index("alerts_read_idx").on(table.isRead),
}));

export type ExpiryAlert = typeof expiryAlerts.$inferSelect;

// ============================================
// SCHEMA EXTENSIONS TO EXISTING TABLES
// ============================================

// Items table extensions (add to items table):
// - hasExpiry: boolean (whether item has expiry dates)
// - expiryAlertDays: integer (30/60/90 days alert threshold)

// Transactions table extensions (add to transactions table):
// - deliveryCharge: decimal (delivery charge amount)
// - transportCharge: decimal (transport charge amount)
// - serviceCharge: decimal (service charge amount)

// TransactionItems table extensions (add to transaction_items table):
// - batchId: varchar (optional - for tracking which batch was sold)

// ============================================
// TYPE EXTENSIONS
// ============================================

export interface AgingBucket {
  bucket: "0-30" | "31-60" | "61-90" | "91-180" | "180+";
  quantity: number;
  value: number;
  batches: Array<{
    batchId: string;
    batchNumber?: string;
    quantity: number;
    ageInDays: number;
    expiryDate?: Date;
  }>;
}

export interface InventoryAgingReport {
  itemId: string;
  itemName: string;
  totalQuantity: number;
  totalValue: number;
  buckets: AgingBucket[];
  slowMoving: boolean; // No movement in 180+ days
}

export interface FinancialStatementLine {
  account: string;
  category?: string;
  debit: number;
  credit: number;
  balance: number;
}

export interface ProfitLossStatement {
  period: { start: Date; end: Date };
  revenue: {
    sales: number;
    otherIncome: number;
    total: number;
  };
  costOfGoodsSold: {
    purchases: number;
    openingStock: number;
    closingStock: number;
    total: number;
  };
  grossProfit: number;
  operatingExpenses: Array<{
    category: string;
    amount: number;
  }>;
  totalOperatingExpenses: number;
  operatingProfit: number;
  otherExpenses: number;
  otherIncome: number;
  netProfit: number;
}

export interface BalanceSheet {
  asOnDate: Date;
  assets: {
    current: Array<FinancialStatementLine>;
    fixed: Array<FinancialStatementLine>;
    total: number;
  };
  liabilities: {
    current: Array<FinancialStatementLine>;
    longTerm: Array<FinancialStatementLine>;
    total: number;
  };
  equity: {
    capital: number;
    retainedEarnings: number;
    total: number;
  };
  total: number; // Should equal assets.total
}

export interface TrialBalance {
  period: { start: Date; end: Date };
  entries: Array<{
    account: string;
    debit: number;
    credit: number;
    balance: number; // debit - credit
  }>;
  totalDebit: number;
  totalCredit: number;
  isBalanced: boolean;
}

