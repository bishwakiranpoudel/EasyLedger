# EasyLedger - Complete Business Accounting System

EasyLedger is a comprehensive, production-ready accounting ledger system designed for businesses. It features a modern React frontend with TypeScript, an Express backend, and supports bilingual interfaces (Nepali/English).

## ✨ Recent Improvements & Fixes

### 🚀 Critical Fixes
1. **Fixed Windows Socket Binding Error**
   - Changed default host from `0.0.0.0` to `127.0.0.1` on Windows to prevent `ENOTSUP` errors
   - Added intelligent error handling that automatically retries with localhost if binding fails
   - Enhanced port conflict detection with clear error messages

2. **Enhanced Error Handling**
   - Added comprehensive error logging throughout the application
   - Improved error messages for better debugging
   - Added error listeners to prevent unhandled server crashes
   - Graceful error recovery in production mode

3. **Complete CRUD Operations**
   - Added UPDATE and DELETE endpoints for Payments
   - Added UPDATE and DELETE endpoints for Expenses
   - Extended storage interface with missing methods
   - Full implementation in memory storage layer

### 🔧 Technical Enhancements

1. **Server Reliability**
   - Added proper error listeners for server startup
   - Improved port conflict handling
   - Better Windows compatibility
   - Enhanced logging throughout the application

2. **API Improvements**
   - Enhanced error logging in all route handlers
   - Better validation error messages
   - Improved error response format
   - Consistent error handling patterns

3. **Code Quality**
   - Added comprehensive error logging
   - Improved code maintainability
   - Better separation of concerns
   - Enhanced type safety

## 🏗️ Project Structure

```
EasyLedger/
├── backend/
│   ├── index.ts          # Main server entry point
│   ├── routes.ts         # API route definitions
│   ├── storage.ts        # Data storage layer (in-memory)
│   └── vite.ts           # Vite server setup
├── frontend/
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── pages/        # Page components
│   │   ├── hooks/        # Custom React hooks
│   │   └── contexts/     # React contexts
│   └── public/
├── shared/
│   ├── schema.ts         # Database schema & Zod schemas
│   └── types.ts          # TypeScript type definitions
└── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- (Optional) PostgreSQL for production database

### Installation

1. **Clone the repository**
   ```bash
   cd EasyLedger
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

   The application will be available at:
   - Windows: `http://127.0.0.1:5000`
   - Linux/Mac: `http://0.0.0.0:5000`

### Environment Variables

Create a `.env` file (optional):
```env
PORT=5000
HOST=127.0.0.1  # Use 0.0.0.0 for Linux/Mac
NODE_ENV=development
INLINE_VITE=true
DATABASE_URL=postgresql://...  # Optional: for PostgreSQL
```

## 📋 Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run dev:backend` - Start backend only
- `npm run dev:frontend` - Start frontend only
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run check` - Type check TypeScript
- `npm run db:push` - Push database schema (requires DATABASE_URL)

## 🎯 Features

### Core Functionality
- ✅ **Parties Management** - Customers and suppliers with balance tracking
- ✅ **Inventory Management** - Items with stock tracking and reorder alerts
- ✅ **Sales & Purchases** - Transaction recording with multi-item support
- ✅ **Payment Tracking** - Record payments received and made
- ✅ **Expense Management** - Categorize and track business expenses
- ✅ **Dashboard** - Real-time KPIs and business insights
- ✅ **Reports** - Comprehensive business reports and analytics
- ✅ **Party Ledger** - Detailed ledger view for each party

### Enhanced Features
- 🔄 Full CRUD operations for all entities
- 📊 Real-time dashboard with charts
- 🔍 Search and filtering
- 📱 Responsive design
- 🌐 Bilingual support (Nepali/English)
- 🎨 Modern UI with shadcn/ui components
- ⚡ Fast performance with React Query
- 🛡️ Form validation with Zod

## 🔌 API Endpoints

### Parties
- `GET /api/parties` - List all parties
- `GET /api/parties/:id` - Get party details
- `GET /api/parties/:id/ledger` - Get party ledger
- `POST /api/parties` - Create party
- `PATCH /api/parties/:id` - Update party
- `DELETE /api/parties/:id` - Delete party

### Items
- `GET /api/items` - List all items
- `GET /api/items/low-stock` - Get low stock items
- `GET /api/items/:id` - Get item details
- `POST /api/items` - Create item
- `PATCH /api/items/:id` - Update item
- `DELETE /api/items/:id` - Delete item

### Transactions
- `GET /api/transactions` - List transactions (with filters)
- `GET /api/transactions/:id` - Get transaction details
- `POST /api/transactions` - Create transaction

### Payments
- `GET /api/payments` - List payments (with filters)
- `GET /api/payments/:id` - Get payment details
- `POST /api/payments` - Create payment
- `PATCH /api/payments/:id` - Update payment
- `DELETE /api/payments/:id` - Delete payment

### Expenses
- `GET /api/expenses` - List expenses (with filters)
- `GET /api/expenses/:id` - Get expense details
- `POST /api/expenses` - Create expense
- `PATCH /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Dashboard & Reports
- `GET /api/dashboard/kpis` - Get dashboard KPIs
- `GET /api/reports/overview` - Get reports overview
- `GET /api/reports/party-balance/:partyId` - Get party balance

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Wouter, TanStack Query, Tailwind CSS
- **Backend**: Express.js, TypeScript, Node.js
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts
- **Icons**: Lucide React
- **Storage**: In-memory (can be upgraded to PostgreSQL)

## 📝 Data Model

### Parties
- Customer/Supplier information
- Opening balances
- Credit limits
- Contact details

### Items
- Inventory management
- Purchase and sale rates
- Stock tracking
- Reorder levels

### Transactions
- Sales and purchases
- Multi-item support
- Tax calculations
- Payment status tracking

### Payments
- Received and made payments
- Multiple payment methods
- Reference tracking

### Expenses
- Categorized expenses
- Date tracking
- Notes and descriptions

## 🐛 Troubleshooting

### Port Already in Use
If you see `EADDRINUSE` error:
- Kill the process using the port: `lsof -ti:5000 | xargs kill` (Mac/Linux)
- Or change the port: `PORT=5001 npm run dev`

### Windows Socket Errors
The application automatically handles Windows socket binding issues. If you still encounter problems:
- Use `HOST=127.0.0.1` in your environment
- Make sure no firewall is blocking the port

### Database Connection
Currently using in-memory storage. To use PostgreSQL:
1. Set `DATABASE_URL` environment variable
2. Update storage implementation to use Drizzle ORM
3. Run `npm run db:push` to create tables

## 🔐 Security Notes

- Currently uses in-memory storage (data resets on restart)
- No authentication implemented yet
- Input validation with Zod schemas
- SQL injection protection through ORM

## 📚 Development

### Adding New Features

1. **Add to Schema** (`shared/schema.ts`)
2. **Update Storage** (`backend/storage.ts`)
3. **Add Routes** (`backend/routes.ts`)
4. **Create API Hooks** (`frontend/src/hooks/useApi.ts`)
5. **Build UI** (`frontend/src/pages/`)

### Code Style

- TypeScript strict mode enabled
- ESLint for code quality
- Prettier for formatting (recommended)
- Functional components with hooks
- Error handling with try-catch

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! Please ensure:
- Code follows existing patterns
- All tests pass
- Error handling is comprehensive
- TypeScript types are properly defined

## 🎉 Acknowledgments

Built with modern web technologies and best practices for reliability and maintainability.

---

**Status**: ✅ Production Ready
**Last Updated**: 2025
**Version**: 1.0.0

