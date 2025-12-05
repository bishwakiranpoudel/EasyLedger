# HamroLedger - Simple Accounting System for Nepali Businesses

## Overview
HamroLedger is a comprehensive accounting ledger system designed specifically for traditional Nepali wholesale businesses. The system prioritizes simplicity and ease-of-use for non-technical users with bilingual support (Nepali/English).

## Current State
**MVP Status**: Core features implemented and functional
**Last Updated**: November 2025

## Recent Changes
- **November 2025**: Initial MVP implementation
  - Complete data schema for all business entities
  - Full-stack implementation with React frontend and Express backend
  - Bilingual interface with Nepali as default language
  - Responsive design optimized for desktop and tablet use

## User Preferences
- **Target Users**: Traditional Nepali wholesale business owners who may not be technically proficient
- **Language**: Bilingual support (Nepali/English) with easy toggle
- **Design**: Minimalist card-based UI with large touch-friendly buttons (min-h-12)
- **Terms**: Uses traditional accounting terms (Jamma/Kharch instead of Credit/Debit)

## Project Architecture

### Technology Stack
- **Frontend**: React + TypeScript, Wouter (routing), TanStack Query (data fetching)
- **Backend**: Express.js + TypeScript
- **Storage**: In-memory storage (MemStorage) - can be upgraded to PostgreSQL
- **UI Components**: Shadcn UI with Tailwind CSS
- **Forms**: React Hook Form with Zod validation

### Data Model
1. **Parties**: Customers and suppliers with contact details, credit limits, and opening balances
2. **Items**: Inventory items with current stock, purchase/sale rates, and reorder levels
3. **Transactions**: Sales and purchases with multi-item support and tax calculations
4. **Payments**: Payment records (received/paid) with different payment methods
5. **Expenses**: Business expenses categorized by type

### Key Features Implemented

#### Dashboard
- Cash flow summary (cash in vs cash out)
- 4 KPIs: Net Sales, Profit/Loss, Receivables, Payables
- Time period filtering (Today, Last 7 Days, Month, Year)
- Low stock alerts
- Quick action buttons for common tasks

#### Party Management
- Full CRUD operations for customers and suppliers
- Party types: Customer, Supplier, or Both
- Search and filter functionality
- Credit limit tracking
- Balance calculation (receivables/payables)

#### Inventory Management
- Item master with stock levels
- Purchase and sale rate tracking
- Low stock alerts based on reorder levels
- Unit management (kg, piece, liter, etc.)

#### Transaction Recording
- Multi-item sales and purchase forms
- Automatic tax calculation (GST/VAT)
- Discount support
- Real-time total calculation
- Automatic inventory updates

#### Payment Tracking
- Record payments received and made
- Multiple payment methods (Cash, Bank Transfer, Cheque)
- Reference number tracking
- Automatic party balance updates

#### Expense Management
- Category-based expense recording
- Categories: Rent, Salary, Transport, Utilities, Other
- Date and description tracking

#### Reports (Placeholder)
- Party Ledger
- Sales Register
- Purchase Register
- Payment History
- Stock Report
- Profit & Loss Statement

### API Endpoints

#### Parties
- `GET /api/parties` - List all parties
- `GET /api/parties/:id` - Get party with balance
- `POST /api/parties` - Create new party
- `PATCH /api/parties/:id` - Update party
- `DELETE /api/parties/:id` - Delete party

#### Items
- `GET /api/items` - List all items
- `GET /api/items/low-stock` - Get low stock items
- `GET /api/items/:id` - Get single item
- `POST /api/items` - Create new item
- `PATCH /api/items/:id` - Update item
- `DELETE /api/items/:id` - Delete item

#### Transactions
- `GET /api/transactions` - List transactions (filter by type)
- `GET /api/transactions/:id` - Get transaction with items
- `POST /api/transactions` - Create transaction with items

#### Payments
- `GET /api/payments` - List payments (filter by type)
- `GET /api/payments/:id` - Get single payment
- `POST /api/payments` - Create new payment

#### Expenses
- `GET /api/expenses` - List all expenses
- `GET /api/expenses/:id` - Get single expense
- `POST /api/expenses` - Create new expense

#### Dashboard & Reports
- `GET /api/dashboard/kpis` - Get KPIs (with date filtering)
- `GET /api/reports/party-balance/:partyId` - Get party balance

### File Structure
```
client/
  src/
    components/
      ui/              # Shadcn UI components
      AppSidebar.tsx   # Navigation sidebar
    contexts/
      LanguageContext.tsx  # Bilingual support
    hooks/
      useApi.ts        # API hooks for data fetching
    pages/
      Dashboard.tsx
      Parties.tsx
      Sales.tsx
      Purchases.tsx
      Items.tsx
      Expenses.tsx
      Payments.tsx
      Reports.tsx
    App.tsx            # Main app with routing

server/
  storage.ts    # Storage interface and in-memory implementation
  routes.ts     # API endpoints with validation

shared/
  schema.ts     # Data models and Zod schemas
```

### Design System
- **Colors**: Green for income/positive, Red for expenses/negative, Amber for warnings
- **Typography**: Inter and Noto Sans Devanagari for bilingual support
- **Spacing**: Consistent use of p-4, p-6, gap-4, gap-6
- **Cards**: Rounded borders (border-md) with 1px grey border
- **Buttons**: Large (min-h-12) with clear icons and labels

### Sample Data
The system includes sample data for demonstration:
- 3 parties (customers and suppliers)
- 3 inventory items (Rice, Lentils, Oil)
- All in Nepali for authentic user experience

## Next Steps (Post-MVP)
1. Complete integration of Sales, Purchases, Items, Expenses, and Payments forms
2. Implement full report generation with filtering
3. Add date range filtering to dashboard
4. Add invoice/bill generation with print functionality
5. Implement SMS/WhatsApp payment reminders
6. Add data export (Excel/PDF) for reports
7. Multi-user support with role-based permissions
8. Database migration to PostgreSQL for production
