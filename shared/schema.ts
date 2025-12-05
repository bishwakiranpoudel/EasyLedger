import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Parties (Customers & Suppliers)
export const parties = pgTable("parties", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull(), // Multi-tenancy
  name: text("name").notNull(),
  type: text("type").notNull(), // 'customer', 'supplier', 'both'
  phone: text("phone"),
  panVat: text("pan_vat"),
  address: text("address"),
  openingBalance: decimal("opening_balance", { precision: 15, scale: 2 }).notNull().default('0'),
  creditLimit: decimal("credit_limit", { precision: 15, scale: 2 }).default('0'),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  orgIdx: index("parties_org_idx").on(table.organizationId),
}));

export const insertPartySchema = createInsertSchema(parties).omit({
  id: true,
  organizationId: true, // Set by middleware
  createdAt: true,
});

export type InsertParty = z.infer<typeof insertPartySchema>;
export type Party = typeof parties.$inferSelect;

// Items (Inventory)
export const items = pgTable("items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull(), // Multi-tenancy
  name: text("name").notNull(),
  unit: text("unit").notNull(), // 'kg', 'piece', 'liter', 'meter', etc.
  currentStock: decimal("current_stock", { precision: 15, scale: 3 }).notNull().default('0'),
  purchaseRate: decimal("purchase_rate", { precision: 15, scale: 2 }).notNull(),
  saleRate: decimal("sale_rate", { precision: 15, scale: 2 }).notNull(),
  reorderLevel: decimal("reorder_level", { precision: 15, scale: 3 }).default('0'),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  orgIdx: index("items_org_idx").on(table.organizationId),
}));

export const insertItemSchema = createInsertSchema(items).omit({
  id: true,
  organizationId: true, // Set by middleware
  createdAt: true,
});

export type InsertItem = z.infer<typeof insertItemSchema>;
export type Item = typeof items.$inferSelect;

// Transactions (Sales & Purchases)
export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull(), // Multi-tenancy
  type: text("type").notNull(), // 'sale' or 'purchase'
  partyId: varchar("party_id").notNull(),
  transactionDate: timestamp("transaction_date").notNull(),
  subtotal: decimal("subtotal", { precision: 15, scale: 2 }).notNull(),
  discount: decimal("discount", { precision: 15, scale: 2 }).notNull().default('0'),
  taxAmount: decimal("tax_amount", { precision: 15, scale: 2 }).notNull().default('0'),
  totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).notNull(),
  paymentStatus: text("payment_status").notNull(), // 'paid', 'unpaid', 'partial'
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  orgIdx: index("transactions_org_idx").on(table.organizationId),
  partyIdx: index("transactions_party_idx").on(table.partyId),
}));

export const insertTransactionSchema = createInsertSchema(transactions, {
  transactionDate: z.coerce.date(),
}).omit({
  id: true,
  organizationId: true, // Set by middleware
  createdAt: true,
});

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;

// Transaction Items (Line items for each transaction)
export const transactionItems = pgTable("transaction_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  transactionId: varchar("transaction_id").notNull(),
  itemId: varchar("item_id").notNull(),
  quantity: decimal("quantity", { precision: 15, scale: 3 }).notNull(),
  rate: decimal("rate", { precision: 15, scale: 2 }).notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
});

export const insertTransactionItemSchema = createInsertSchema(transactionItems).omit({
  id: true,
  transactionId: true,
});

export type InsertTransactionItem = z.infer<typeof insertTransactionItemSchema>;
export type TransactionItem = typeof transactionItems.$inferSelect;

// Payments
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull(), // Multi-tenancy
  type: text("type").notNull(), // 'received' or 'paid'
  partyId: varchar("party_id").notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  paymentMethod: text("payment_method").notNull(), // 'cash', 'bank', 'cheque'
  paymentDate: timestamp("payment_date").notNull(),
  reference: text("reference"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  orgIdx: index("payments_org_idx").on(table.organizationId),
  partyIdx: index("payments_party_idx").on(table.partyId),
}));

export const insertPaymentSchema = createInsertSchema(payments, {
  paymentDate: z.coerce.date(),
}).omit({
  id: true,
  organizationId: true, // Set by middleware
  createdAt: true,
});

export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

// Expenses
export const expenses = pgTable("expenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull(), // Multi-tenancy
  category: text("category").notNull(), // 'rent', 'salary', 'transport', 'utilities', 'other'
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  expenseDate: timestamp("expense_date").notNull(),
  description: text("description"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  orgIdx: index("expenses_org_idx").on(table.organizationId),
}));

export const insertExpenseSchema = createInsertSchema(expenses, {
  expenseDate: z.coerce.date(),
}).omit({
  id: true,
  organizationId: true, // Set by middleware
  createdAt: true,
});

export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type Expense = typeof expenses.$inferSelect;

// Organizations (Multi-tenancy)
export const organizations = pgTable("organizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  address: text("address"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertOrganizationSchema = createInsertSchema(organizations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;
export type Organization = typeof organizations.$inferSelect;

// Users
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  phone: text("phone"),
  role: text("role").notNull().default("user"), // 'admin', 'user', 'viewer'
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => ({
  emailIdx: index("users_email_idx").on(table.email),
}));

export const insertUserSchema = createInsertSchema(users, {
  email: z.string().email(),
  password: z.string().min(6),
}).omit({
  id: true,
  passwordHash: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// User-Organization relationship (Many-to-Many)
export const userOrganizations = pgTable("user_organizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  organizationId: varchar("organization_id").notNull(),
  role: text("role").notNull().default("member"), // 'owner', 'admin', 'member'
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  userOrgIdx: index("user_org_idx").on(table.userId, table.organizationId),
}));

export const insertUserOrganizationSchema = createInsertSchema(userOrganizations).omit({
  id: true,
  createdAt: true,
});

export type InsertUserOrganization = z.infer<typeof insertUserOrganizationSchema>;
export type UserOrganization = typeof userOrganizations.$inferSelect;
