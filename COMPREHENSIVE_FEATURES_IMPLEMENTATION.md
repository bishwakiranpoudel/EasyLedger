# Comprehensive Business System Features - Implementation Plan

## Overview
This document outlines the complete implementation of 5 major feature sets that will transform the system into a comprehensive, business-ready solution with full Nepali business practices support.

## Feature Sets

### 1. Bikram Sambat (BS) Date Support
**Scope**: System-wide date handling with dual calendar system
- **BS Date Converter**: AD ↔ BS conversion utilities
- **BS Date Picker Component**: Dual calendar UI component
- **Fiscal Year Support**: Baisakh (mid-April) to Chaitra (mid-April)
- **Integration Points**:
  - All date inputs (transactions, payments, expenses)
  - All date filters (dashboard, reports, listings)
  - Reports with fiscal year options
  - Financial statements with fiscal year

**Implementation Steps**:
1. Create BS date conversion library (`lib/bsDate.ts`)
2. Create BS date picker component (`components/ui/bsDatePicker.tsx`)
3. Update all date inputs to support BS/AD toggle
4. Add fiscal year utilities
5. Update all filters and reports

---

### 2. Inventory Aging Report
**Scope**: Track inventory age and detect slow-moving stock
- **Aging Buckets**: 0-30, 31-60, 61-90, 91-180, 180+ days
- **FIFO Layer Tracking**: Track purchase batches per item
- **Slow-moving Stock Detection**: Automatic identification
- **Batch Management**: Track purchase dates per batch

**Schema Changes Needed**:
- Add `inventoryBatches` table to track batches
- Link batches to transaction items
- Track purchase date, expiry date per batch

**Implementation Steps**:
1. Create inventory batches schema and storage
2. Update transaction creation to create batches
3. Implement FIFO logic in sales
4. Create aging report backend logic
5. Build aging report UI

---

### 3. Expiry & Near-Expiry Alerts
**Scope**: Track expiry dates and provide alerts
- **Expiry Date Fields**: Add to items and batches
- **Batch-wise Expiry**: Track expiry per batch
- **Alert System**: 30/60/90 day warnings
- **Dashboard Integration**: Prominent expiry alerts
- **Report Integration**: Expiry reports

**Schema Changes Needed**:
- Add `hasExpiry` boolean to items
- Add `expiryDate` to inventory batches
- Create alerts/notifications system

**Implementation Steps**:
1. Update item schema for expiry support
2. Update batch schema for expiry dates
3. Create alert calculation logic
4. Add dashboard alert widget
5. Create expiry reports page

---

### 4. Delivery & Service Charge Module
**Scope**: Track deliveries and additional charges
- **Delivery Notes**: Separate delivery tracking
- **Transport Charges**: Track transport costs
- **Service Charges**: Additional service fees
- **Transaction Integration**: Add charges to transactions

**Schema Changes Needed**:
- Add `deliveryCharge`, `transportCharge`, `serviceCharge` to transactions
- Create `deliveries` table for delivery notes
- Link deliveries to transactions

**Implementation Steps**:
1. Update transaction schema for charges
2. Create deliveries schema and storage
3. Update transaction UI to include charges
4. Create delivery notes page
5. Add charges to reports and statements

---

### 5. Financial Statements
**Scope**: Complete accounting statements
- **Profit & Loss Statement**: Revenue, expenses, profit
- **Balance Sheet**: Assets, liabilities, equity
- **Trial Balance**: Account-wise balances
- **Fiscal Year Reports**: BS fiscal year support

**Implementation Steps**:
1. Create financial statements backend logic
2. Implement P&L calculation
3. Implement Balance Sheet calculation
4. Implement Trial Balance
5. Create financial statements UI pages
6. Add print/export functionality

---

## Implementation Order

### Phase 1: Foundation (Schema & Core Utilities)
1. Update schemas for all new fields
2. Create BS date conversion utilities
3. Create inventory batch tracking foundation
4. Update transaction schema for charges

### Phase 2: Core Features
1. Implement BS date picker and integration
2. Implement inventory aging with FIFO
3. Implement expiry management
4. Implement delivery & service charges

### Phase 3: Reports & Statements
1. Create aging report UI
2. Create expiry alerts and reports
3. Implement financial statements (P&L, Balance Sheet, Trial Balance)
4. Add fiscal year support to all reports

### Phase 4: Integration & Polish
1. Connect all modules
2. Add navigation links
3. Dashboard integration
4. Testing and refinement

---

## Technical Considerations

### BS Date Conversion
- Use established conversion algorithm
- Handle leap years correctly
- Support date range validation
- Cache conversions for performance

### FIFO Implementation
- Track batch creation on purchase
- Use FIFO on sales to match batches
- Maintain batch quantities
- Handle partial batch consumption

### Expiry Management
- Calculate days until expiry
- Generate alerts automatically
- Support batch-level expiry
- Handle expired stock separately

### Financial Statements
- Calculate from all transactions
- Group by account/category
- Support date range filtering
- Ensure accounting equation balance (Assets = Liabilities + Equity)

---

## File Structure

```
shared/
  schema.ts (updated with new tables/fields)
  types.ts (new types for batches, statements)

lib/
  bsDate.ts (BS conversion utilities)
  fiscalYear.ts (fiscal year utilities)
  fifo.ts (FIFO batch matching)

frontend/src/
  components/
    ui/
      bsDatePicker.tsx (BS date picker component)
      bsCalendar.tsx (BS calendar component)
    inventory/
      AgingReport.tsx
      ExpiryAlerts.tsx
    financial/
      ProfitLoss.tsx
      BalanceSheet.tsx
      TrialBalance.tsx
  
  pages/
    InventoryAging.tsx
    ExpiryManagement.tsx
    Deliveries.tsx
    FinancialStatements.tsx
  
  hooks/
    useAging.ts
    useExpiry.ts
    useFinancial.ts

backend/
  storage.ts (batch tracking, FIFO logic)
  routes.ts (new endpoints)
  financialStatements.ts (statement calculations)
```

---

## Success Criteria

- ✅ All dates can be entered/viewed in both BS and AD
- ✅ Fiscal year (Baisakh-Chaitra) works throughout
- ✅ Inventory aging shows accurate buckets
- ✅ FIFO correctly tracks and consumes batches
- ✅ Expiry alerts appear 30/60/90 days before
- ✅ Delivery notes track all deliveries
- ✅ Service/transport charges included in transactions
- ✅ P&L, Balance Sheet, Trial Balance calculate correctly
- ✅ All modules connected and navigable
- ✅ Dashboard shows relevant alerts and metrics

