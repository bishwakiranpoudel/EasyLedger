# Complete Business System Features Implementation Plan

## Overview
Implementing comprehensive business features to create a complete, connected business management system.

## Feature Breakdown

### 1. Bikram Sambat (BS) Date Support
- **BS Date Converter Utility** - AD ↔ BS conversion
- **BS Date Picker Component** - Dual calendar system
- **BS Filters** - All date filters support both calendars
- **Fiscal Year Support** - Baisakh (mid-April) to Chaitra (mid-April)
- **Integration Points**: Dashboard, Reports, Transactions, Payments, Expenses, All filters

### 2. Inventory Aging Report
- **Aging Buckets**: 0-30, 31-60, 61-90, 91-180, 180+ days
- **FIFO Layer Tracking** - Track purchase batches
- **Slow-moving Stock Detection**
- **Schema Updates**: Add purchase date tracking per batch
- **Report UI**: Aging analysis table/charts

### 3. Expiry & Near-Expiry Alerts
- **Expiry Date Fields** - Items and transaction items
- **Batch Management** - Track expiry per batch
- **Alert System**: 30/60/90 day warnings
- **Dashboard Alerts** - Prominent expiry warnings
- **Report Integration** - Expiry reports

### 4. Delivery & Service Charge Module
- **Delivery Notes** - Track deliveries separately
- **Transport Charges** - Separate billing
- **Service Charges** - Additional service fees
- **Transaction Integration** - Add to sales/purchases
- **Reporting** - Delivery/service charge analytics

### 5. Financial Statements
- **Profit & Loss Statement** - Full P&L with categories
- **Balance Sheet** - Assets, Liabilities, Equity
- **Trial Balance** - Account-wise balances
- **Fiscal Year Reports** - BS fiscal year support
- **Print/Export** - PDF/Excel export

## Implementation Order
1. Schema updates (expiry, batches, charges)
2. BS Date utilities and converters
3. Expiry management system
4. Inventory aging (FIFO tracking)
5. Delivery & Service charges
6. Financial statements
7. Full integration and connections

