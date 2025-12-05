import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Party, Item, Transaction, TransactionItem, Payment, Expense } from "@shared/schema";
import type { PartyLedgerResponse, ReportsOverview } from "@shared/types";

export type PartyWithStats = Party & {
  balance?: number;
  lastTransactionDate?: string;
  lastPaymentDate?: string;
};

// Parties hooks
export function useParties() {
  return useQuery({
    queryKey: ["/api/parties"],
    queryFn: () =>
      fetch("/api/parties").then((res) => res.json()) as Promise<PartyWithStats[]>,
  });
}

export function useParty(id: string) {
  return useQuery({
    queryKey: ["/api/parties", id],
    queryFn: () => fetch(`/api/parties/${id}`).then(res => res.json()) as Promise<Party & { balance: number }>,
    enabled: !!id,
  });
}

export function useCreateParty() {
  return useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/parties", data).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/parties"] });
    },
  });
}

export function useUpdateParty() {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiRequest("PATCH", `/api/parties/${id}`, data).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/parties"] });
    },
  });
}

// Items hooks
export function useItems() {
  return useQuery({
    queryKey: ["/api/items"],
    queryFn: () => fetch("/api/items").then((res) => res.json()) as Promise<Item[]>,
  });
}

export function useLowStockItems() {
  return useQuery({
    queryKey: ["/api/items/low-stock"],
    queryFn: () =>
      fetch("/api/items/low-stock").then((res) => res.json()) as Promise<Item[]>,
  });
}

export function useCreateItem() {
  return useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/items", data).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
    },
  });
}

export function useUpdateItem() {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiRequest("PATCH", `/api/items/${id}`, data).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
    },
  });
}

// Transactions hooks
type TransactionFilters = {
  type?: Transaction["type"];
  partyId?: string;
  startDate?: Date;
  endDate?: Date;
};

const buildQueryString = (params: Record<string, string | undefined>) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      searchParams.set(key, value);
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : "";
};

export function useTransactions(filters?: TransactionFilters) {
  const queryKey = [
    "/api/transactions",
    filters?.type ?? "all",
    filters?.partyId ?? "",
    filters?.startDate?.toISOString() ?? "",
    filters?.endDate?.toISOString() ?? "",
  ];

  return useQuery({
    queryKey,
    queryFn: () => {
      const query = buildQueryString({
        type: filters?.type,
        partyId: filters?.partyId,
        startDate: filters?.startDate?.toISOString(),
        endDate: filters?.endDate?.toISOString(),
      });
      const url = `/api/transactions${query}`;
      return fetch(url).then((res) => res.json()) as Promise<Transaction[]>;
    },
  });
}

export type TransactionWithItems = Transaction & {
  items?: TransactionItem[];
};

export function useTransaction(id?: string) {
  return useQuery({
    queryKey: ["/api/transactions", id],
    queryFn: () => {
      if (!id) throw new Error("Transaction ID is required");
      return fetch(`/api/transactions/${id}`).then((res) => res.json()) as Promise<TransactionWithItems>;
    },
    enabled: !!id,
  });
}

export function useCreateTransaction() {
  return useMutation({
    mutationFn: (data: any) =>
      apiRequest("POST", "/api/transactions", data).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/kpis"] });
      queryClient.invalidateQueries({ queryKey: ["/api/parties"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/overview"] });
    },
  });
}

export function useUpdateTransaction() {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiRequest("PATCH", `/api/transactions/${id}`, data).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/kpis"] });
      queryClient.invalidateQueries({ queryKey: ["/api/parties"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/overview"] });
    },
  });
}

export function useDeleteTransaction() {
  return useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/transactions/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/kpis"] });
      queryClient.invalidateQueries({ queryKey: ["/api/parties"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/overview"] });
    },
  });
}

// Payments hooks
type PaymentFilters = {
  type?: Payment["type"];
  partyId?: string;
  startDate?: Date;
  endDate?: Date;
};

export function usePayments(filters?: PaymentFilters) {
  return useQuery({
    queryKey: [
      "/api/payments",
      filters?.type ?? "all",
      filters?.partyId ?? "",
      filters?.startDate?.toISOString() ?? "",
      filters?.endDate?.toISOString() ?? "",
    ],
    queryFn: () => {
      const query = buildQueryString({
        type: filters?.type,
        partyId: filters?.partyId,
        startDate: filters?.startDate?.toISOString(),
        endDate: filters?.endDate?.toISOString(),
      });
      const url = `/api/payments${query}`;
      return fetch(url).then((res) => res.json()) as Promise<Payment[]>;
    },
  });
}

export function useCreatePayment() {
  return useMutation({
    mutationFn: (data: any) =>
      apiRequest("POST", "/api/payments", data).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/parties"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/kpis"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/overview"] });
    },
  });
}

export function usePayment(id?: string) {
  return useQuery({
    queryKey: ["/api/payments", id],
    queryFn: () => {
      if (!id) throw new Error("Payment ID is required");
      return fetch(`/api/payments/${id}`).then((res) => res.json()) as Promise<Payment>;
    },
    enabled: !!id,
  });
}

export function useUpdatePayment() {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiRequest("PATCH", `/api/payments/${id}`, data).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/parties"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/kpis"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/overview"] });
    },
  });
}

export function useDeletePayment() {
  return useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/payments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/parties"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/kpis"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/overview"] });
    },
  });
}

// Expenses hooks
type ExpenseFilters = {
  category?: string;
  startDate?: Date;
  endDate?: Date;
};

export function useExpenses(filters?: ExpenseFilters) {
  return useQuery({
    queryKey: [
      "/api/expenses",
      filters?.category ?? "all",
      filters?.startDate?.toISOString() ?? "",
      filters?.endDate?.toISOString() ?? "",
    ],
    queryFn: () => {
      const query = buildQueryString({
        category: filters?.category,
        startDate: filters?.startDate?.toISOString(),
        endDate: filters?.endDate?.toISOString(),
      });
      const url = `/api/expenses${query}`;
      return fetch(url).then((res) => res.json()) as Promise<Expense[]>;
    },
  });
}

export function useCreateExpense() {
  return useMutation({
    mutationFn: (data: any) =>
      apiRequest("POST", "/api/expenses", data).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/kpis"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/overview"] });
    },
  });
}

export function useExpense(id?: string) {
  return useQuery({
    queryKey: ["/api/expenses", id],
    queryFn: () => {
      if (!id) throw new Error("Expense ID is required");
      return fetch(`/api/expenses/${id}`).then((res) => res.json()) as Promise<Expense>;
    },
    enabled: !!id,
  });
}

export function useUpdateExpense() {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiRequest("PATCH", `/api/expenses/${id}`, data).then((res) => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/kpis"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/overview"] });
    },
  });
}

export function useDeleteExpense() {
  return useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/expenses/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/kpis"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/overview"] });
    },
  });
}

// Dashboard hooks
export function useDashboardKPIs(startDate?: Date, endDate?: Date) {
  return useQuery({
    queryKey: startDate && endDate 
      ? ["/api/dashboard/kpis", startDate.toISOString(), endDate.toISOString()]
      : ["/api/dashboard/kpis"],
    queryFn: () => {
      let url = "/api/dashboard/kpis";
      if (startDate && endDate) {
        url += `?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`;
      }
      return fetch(url).then(res => res.json());
    },
  });
}

export function usePartyLedger(partyId?: string) {
  return useQuery({
    queryKey: ["/api/parties", partyId, "ledger"],
    queryFn: () => {
      if (!partyId) {
        throw new Error("partyId is required to fetch ledger");
      }
      return fetch(`/api/parties/${partyId}/ledger`).then((res) =>
        res.json(),
      ) as Promise<PartyLedgerResponse>;
    },
    enabled: !!partyId,
  });
}

export function useReportsOverview(startDate?: Date, endDate?: Date) {
  return useQuery({
    queryKey: startDate && endDate
      ? ["/api/reports/overview", startDate.toISOString(), endDate.toISOString()]
      : ["/api/reports/overview"],
    queryFn: () => {
      let url = "/api/reports/overview";
      if (startDate && endDate) {
        url += `?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`;
      }
      return fetch(url).then((res) => res.json()) as Promise<ReportsOverview>;
    },
  });
}
