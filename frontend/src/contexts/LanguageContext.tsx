import { createContext, useContext, useState, useEffect } from "react";

type Language = "en" | "ne";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    dashboard: "Dashboard",
    parties: "Parties",
    sales: "Sales",
    purchases: "Purchases",
    items: "Items",
    expenses: "Expenses",
    payments: "Payments",
    transactions: "Transactions",
    reports: "Reports",
    
    // Dashboard
    cashFlow: "Cash Flow",
    cashIn: "Cash In",
    cashOut: "Cash Out",
    netSales: "Net Sales",
    profitLoss: "Profit/Loss",
    receivables: "To Collect",
    payables: "To Pay",
    today: "Today",
    last7Days: "Last 7 Days",
    thisMonth: "This Month",
    thisYear: "This Year",
    salesPurchaseTrend: "Sales & Purchase Trend",
    topExpenses: "Top Expenses",
    partyOutstanding: "Party Outstanding",
    creditStatus: "Credit Status",
    quickActions: "Quick Actions",
    recordSale: "Record Sale",
    recordPurchase: "Record Purchase",
    addExpense: "Add Expense",
    alerts: "Alerts",
    lowStock: "Low Stock Items",
    overduePayments: "Overdue Payments",
    
    // Parties
    addParty: "Add Party",
    partyName: "Party Name",
    partyType: "Party Type",
    customer: "Customer",
    supplier: "Supplier",
    both: "Both",
    phone: "Phone Number",
    panVat: "PAN/VAT Number",
    address: "Address",
    openingBalance: "Opening Balance",
    creditLimit: "Credit Limit",
    totalDue: "Total Due",
    lastTransaction: "Last Transaction",
    
    // Transactions
    date: "Date",
    selectParty: "Select Party",
    selectItem: "Select Item",
    quantity: "Quantity",
    rate: "Rate",
    amount: "Amount",
    discount: "Discount",
    tax: "Tax",
    subtotal: "Subtotal",
    total: "Total",
    addItem: "Add Item",
    notes: "Notes",
    save: "Save",
    cancel: "Cancel",
    
    // Payments
    paymentDate: "Payment Date",
    paymentMethod: "Payment Method",
    paymentStatus: "Payment Status",
    cash: "Cash",
    bank: "Bank Transfer",
    cheque: "Cheque",
    reference: "Reference Number",
    paymentReceived: "Payment Received",
    paymentMade: "Payment Made",
    
    // Items
    itemName: "Item Name",
    unit: "Unit",
    currentStock: "Current Stock",
    purchaseRate: "Purchase Rate",
    saleRate: "Sale Rate",
    reorderLevel: "Reorder Level",
    
    // Expenses
    category: "Category",
    rent: "Rent",
    salary: "Salary",
    transport: "Transport",
    utilities: "Utilities",
    other: "Other",
    description: "Description",
    
    // Reports
    partyLedger: "Party Ledger",
    salesRegister: "Sales Register",
    purchaseRegister: "Purchase Register",
    paymentHistory: "Payment History",
    stockReport: "Stock Report",
    profitLossStatement: "Profit & Loss Statement",
    
    // Common
    search: "Search",
    filter: "Filter",
    export: "Export",
    print: "Print",
    edit: "Edit",
    delete: "Delete",
    view: "View",
    noRecords: "No records found",
    loading: "Loading...",
    close: "Close",
    success: "Success",
  },
  ne: {
    // Navigation
    dashboard: "ड्यासबोर्ड",
    parties: "पार्टीहरू",
    sales: "बिक्री",
    purchases: "खरिद",
    items: "सामानहरू",
    expenses: "खर्च",
    payments: "भुक्तानी",
    transactions: "लेनदेनहरू",
    reports: "रिपोर्टहरू",
    
    // Dashboard
    cashFlow: "नगद प्रवाह",
    cashIn: "जम्मा",
    cashOut: "खर्च",
    netSales: "कुल बिक्री",
    profitLoss: "नाफा/नोक्सान",
    receivables: "लिन बाँकी",
    payables: "दिन बाँकी",
    today: "आज",
    last7Days: "पछिल्लो ७ दिन",
    thisMonth: "यो महिना",
    thisYear: "यो वर्ष",
    salesPurchaseTrend: "बिक्री र खरिद प्रवृत्ति",
    topExpenses: "मुख्य खर्चहरू",
    partyOutstanding: "पार्टी बाँकी",
    creditStatus: "क्रेडिट स्थिति",
    quickActions: "छिटो कार्यहरू",
    recordSale: "बिक्री लेख्नुहोस्",
    recordPurchase: "खरिद लेख्नुहोस्",
    addExpense: "खर्च थप्नुहोस्",
    alerts: "सूचनाहरू",
    lowStock: "कम स्टक सामानहरू",
    overduePayments: "बाँकी भुक्तानी",
    
    // Parties
    addParty: "पार्टी थप्नुहोस्",
    partyName: "पार्टीको नाम",
    partyType: "पार्टी प्रकार",
    customer: "ग्राहक",
    supplier: "आपूर्तिकर्ता",
    both: "दुवै",
    phone: "फोन नम्बर",
    panVat: "प्यान/भ्याट नम्बर",
    address: "ठेगाना",
    openingBalance: "सुरुवाती बाँकी",
    creditLimit: "क्रेडिट सीमा",
    totalDue: "कुल बाँकी",
    lastTransaction: "अन्तिम लेनदेन",
    
    // Transactions
    date: "मिति",
    selectParty: "पार्टी छान्नुहोस्",
    selectItem: "सामान छान्नुहोस्",
    quantity: "परिमाण",
    rate: "दर",
    amount: "रकम",
    discount: "छुट",
    tax: "कर",
    subtotal: "उपकुल",
    total: "जम्मा",
    addItem: "सामान थप्नुहोस्",
    notes: "टिप्पणी",
    save: "सुरक्षित गर्नुहोस्",
    cancel: "रद्द गर्नुहोस्",
    
    // Payments
    paymentDate: "भुक्तानी मिति",
    paymentMethod: "भुक्तानी विधि",
    paymentStatus: "भुक्तानी स्थिति",
    cash: "नगद",
    bank: "बैंक",
    cheque: "चेक",
    reference: "सन्दर्भ नम्बर",
    paymentReceived: "भुक्तानी प्राप्त",
    paymentMade: "भुक्तानी गरियो",
    
    // Items
    itemName: "सामानको नाम",
    unit: "एकाइ",
    currentStock: "हालको स्टक",
    purchaseRate: "खरिद दर",
    saleRate: "बिक्री दर",
    reorderLevel: "पुन: अर्डर स्तर",
    
    // Expenses
    category: "वर्ग",
    rent: "भाडा",
    salary: "तलब",
    transport: "यातायात",
    utilities: "उपयोगिता",
    other: "अन्य",
    description: "विवरण",
    
    // Reports
    partyLedger: "पार्टी खाता",
    salesRegister: "बिक्री दर्ता",
    purchaseRegister: "खरिद दर्ता",
    paymentHistory: "भुक्तानी इतिहास",
    stockReport: "स्टक रिपोर्ट",
    profitLossStatement: "नाफा नोक्सान विवरण",
    
    // Common
    search: "खोज्नुहोस्",
    filter: "फिल्टर",
    export: "निर्यात",
    print: "प्रिन्ट",
    edit: "सम्पादन",
    delete: "मेटाउनुहोस्",
    view: "हेर्नुहोस्",
    noRecords: "कुनै रेकर्ड भेटिएन",
    loading: "लोड हुँदैछ...",
    close: "बन्द गर्नुहोस्",
    success: "सफलता",
  },
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem("language");
    return (saved as Language) || "ne"; // Default to Nepali
  });

  useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
