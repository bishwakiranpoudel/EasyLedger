import { useState, useMemo } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useTransactions,
  useTransaction,
  useParties,
  useItems,
  useUpdateTransaction,
  useDeleteTransaction,
  type TransactionWithItems,
} from "@/hooks/useApi";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import {
  ShoppingCart,
  ShoppingBag,
  Search,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Calendar,
  Loader2,
} from "lucide-react";
import type { Transaction } from "@shared/schema";
import { format } from "date-fns";
import { adToBs, formatBSDate } from "@/lib/bsDate";

type TransactionWithParty = Transaction & {
  partyName?: string;
};

export default function Transactions() {
  const { t, language } = useLanguage();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "sale" | "purchase">("all");
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionWithParty | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isStatusEditDialogOpen, setIsStatusEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { data: transactions = [], isLoading } = useTransactions({
    type: typeFilter === "all" ? undefined : typeFilter,
  });
  const { data: parties = [] } = useParties();
  const { data: items = [] } = useItems();
  const { data: transactionDetails, isLoading: isLoadingDetails } = useTransaction(
    selectedTransaction?.id
  );
  const updateTransaction = useUpdateTransaction();
  const deleteTransaction = useDeleteTransaction();

  const transactionsWithParty: TransactionWithParty[] = useMemo(() => {
    return transactions.map((txn) => ({
      ...txn,
      partyName: parties.find((p) => p.id === txn.partyId)?.name || "Unknown",
    }));
  }, [transactions, parties]);

  const filteredTransactions = useMemo(() => {
    return transactionsWithParty.filter((txn) => {
      const matchesSearch =
        txn.partyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        txn.id.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [transactionsWithParty, searchQuery]);

  const handleViewTransaction = (txn: TransactionWithParty) => {
    setSelectedTransaction(txn);
    setIsViewDialogOpen(true);
  };

  const handleEditStatus = (txn: TransactionWithParty) => {
    setSelectedTransaction(txn);
    setIsStatusEditDialogOpen(true);
  };

  const handleDeleteClick = (txn: TransactionWithParty) => {
    setSelectedTransaction(txn);
    setIsDeleteDialogOpen(true);
  };

  const handleStatusUpdate = async (newStatus: Transaction["paymentStatus"]) => {
    if (!selectedTransaction) return;

    try {
      await updateTransaction.mutateAsync({
        id: selectedTransaction.id,
        data: { paymentStatus: newStatus },
      });
      toast({
        title: language === "ne" ? "सफलता" : "Success",
        description: language === "ne" ? "स्थिति अपडेट भयो" : "Status updated successfully",
      });
      setIsStatusEditDialogOpen(false);
      setSelectedTransaction(null);
    } catch (error) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description: language === "ne" ? "स्थिति अपडेट गर्न सकिएन" : "Failed to update status",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!selectedTransaction) return;

    try {
      await deleteTransaction.mutateAsync(selectedTransaction.id);
      toast({
        title: language === "ne" ? "सफलता" : "Success",
        description: language === "ne" ? "लेनदेन मेटाइयो" : "Transaction deleted successfully",
      });
      setIsDeleteDialogOpen(false);
      setSelectedTransaction(null);
    } catch (error) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description: language === "ne" ? "लेनदेन मेटाउन सकिएन" : "Failed to delete transaction",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: Transaction["paymentStatus"]) => {
    const statusConfig = {
      paid: { label: language === "ne" ? "भुक्तानी भयो" : "Paid", variant: "default" as const },
      unpaid: { label: language === "ne" ? "बाँकी" : "Unpaid", variant: "destructive" as const },
      partial: { label: language === "ne" ? "आंशिक" : "Partial", variant: "secondary" as const },
    };
    const config = statusConfig[status] || statusConfig.unpaid;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            {t("transactions") || "Transactions"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === "ne" ? "सबै लेनदेनहरू हेर्नुहोस्" : "View and manage all transactions"}
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            size="lg"
            className="min-h-12"
            onClick={() => setLocation("/sales")}
          >
            <ShoppingCart className="mr-2 h-5 w-5" />
            {t("sales")}
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="min-h-12"
            onClick={() => setLocation("/purchases")}
          >
            <ShoppingBag className="mr-2 h-5 w-5" />
            {t("purchases")}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={t("search") + "..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-12 pl-10"
            />
          </div>
          <Select value={typeFilter} onValueChange={(value: typeof typeFilter) => setTypeFilter(value)}>
            <SelectTrigger className="h-12 w-full md:w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("all") || "All"}</SelectItem>
              <SelectItem value="sale">{t("sales")}</SelectItem>
              <SelectItem value="purchase">{t("purchases")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Transactions Table */}
      <Card>
        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-muted-foreground">
              {searchQuery
                ? t("noRecords")
                : language === "ne"
                  ? "कुनै लेनदेन फेला परेन"
                  : "No transactions found"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("date")}</TableHead>
                  <TableHead>{t("type")}</TableHead>
                  <TableHead>{t("selectParty")}</TableHead>
                  <TableHead>{language === "ne" ? "सामानहरू" : "Items"}</TableHead>
                  <TableHead className="text-right">{t("total")}</TableHead>
                  <TableHead>{t("paymentStatus")}</TableHead>
                  <TableHead className="w-[70px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((txn) => (
                  <TableRow key={txn.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {format(new Date(txn.transactionDate), "MMM dd, yyyy")}
                        </div>
                        <p className="text-xs text-muted-foreground pl-6">
                          {language === "ne" ? "बि.सं." : "BS"}: {formatBSDate(adToBs(new Date(txn.transactionDate)), language)}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={txn.type === "sale" ? "default" : "secondary"}>
                        {txn.type === "sale" ? (
                          <>
                            <ShoppingCart className="mr-1 h-3 w-3" />
                            {t("sales")}
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="mr-1 h-3 w-3" />
                            {t("purchases")}
                          </>
                        )}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={() => setLocation(`/parties`)}
                        className="text-left font-medium hover:underline"
                      >
                        {txn.partyName}
                      </button>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {language === "ne" ? "विवरण हेर्नुहोस्" : "View details"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      रू {Number(txn.totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>{getStatusBadge(txn.paymentStatus)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewTransaction(txn)}>
                            <Eye className="mr-2 h-4 w-4" />
                            {t("view")}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditStatus(txn)}>
                            <Edit className="mr-2 h-4 w-4" />
                            {language === "ne" ? "स्थिति सम्पादन" : "Edit Status"}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDeleteClick(txn)}
                            className="text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            {t("delete")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* View Transaction Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {language === "ne" ? "लेनदेन विवरण" : "Transaction Details"}
            </DialogTitle>
          </DialogHeader>
          {selectedTransaction && (
            <>
              {isLoadingDetails ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="text-sm text-muted-foreground">{t("date")}</p>
                      <p className="font-medium">
                        {format(new Date(selectedTransaction.transactionDate), "PPP")}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {language === "ne" ? "बि.सं." : "BS"}: {formatBSDate(adToBs(new Date(selectedTransaction.transactionDate)), language)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{t("selectParty")}</p>
                      <p className="font-medium">{selectedTransaction.partyName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{t("type")}</p>
                      <p className="font-medium">
                        {selectedTransaction.type === "sale" ? t("sales") : t("purchases")}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{t("paymentStatus")}</p>
                      <div className="mt-1">{getStatusBadge(selectedTransaction.paymentStatus)}</div>
                    </div>
                  </div>

                  {/* Transaction Items */}
                  {transactionDetails?.items && transactionDetails.items.length > 0 && (
                    <div className="rounded-md border">
                      <div className="p-4 border-b">
                        <h4 className="font-semibold">
                          {language === "ne" ? "सामानहरू" : "Items"}
                        </h4>
                      </div>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{language === "ne" ? "सामान" : "Item"}</TableHead>
                            <TableHead className="text-right">{t("quantity")}</TableHead>
                            <TableHead className="text-right">{t("rate")}</TableHead>
                            <TableHead className="text-right">{t("amount")}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {transactionDetails.items.map((item) => {
                            const itemName = items.find((i) => i.id === item.itemId)?.name || "Unknown Item";
                            return (
                              <TableRow key={item.id}>
                                <TableCell className="font-medium">{itemName}</TableCell>
                                <TableCell className="text-right tabular-nums">
                                  {Number(item.quantity).toLocaleString()}
                                </TableCell>
                                <TableCell className="text-right tabular-nums">
                                  रू {Number(item.rate).toLocaleString()}
                                </TableCell>
                                <TableCell className="text-right font-semibold tabular-nums">
                                  रू {Number(item.amount).toLocaleString()}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  )}

                  <div className="grid gap-4 rounded-md border p-4 md:grid-cols-3">
                    <div>
                      <p className="text-sm text-muted-foreground">{t("subtotal")}</p>
                      <p className="text-lg font-semibold">
                        रू {Number(selectedTransaction.subtotal).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{t("discount")}</p>
                      <p className="text-lg font-semibold">
                        रू {Number(selectedTransaction.discount).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{t("total")}</p>
                      <p className="text-lg font-semibold text-green-600">
                        रू {Number(selectedTransaction.totalAmount).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  {selectedTransaction.notes && (
                    <div>
                      <p className="text-sm text-muted-foreground">{t("notes")}</p>
                      <p className="mt-1">{selectedTransaction.notes}</p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              {t("close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Status Dialog */}
      <Dialog open={isStatusEditDialogOpen} onOpenChange={setIsStatusEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === "ne" ? "स्थिति सम्पादन" : "Edit Payment Status"}</DialogTitle>
          </DialogHeader>
          {selectedTransaction && (
            <div className="space-y-4 py-4">
              <div className="grid gap-2">
                <p className="text-sm text-muted-foreground">
                  {language === "ne" ? "वर्तमान स्थिति" : "Current Status"}
                </p>
                <p className="font-medium">{getStatusBadge(selectedTransaction.paymentStatus)}</p>
              </div>
              <div className="grid gap-2">
                <p className="text-sm text-muted-foreground">
                  {language === "ne" ? "नयाँ स्थिति" : "New Status"}
                </p>
                <Select
                  defaultValue={selectedTransaction.paymentStatus}
                  onValueChange={(value: Transaction["paymentStatus"]) => {
                    handleStatusUpdate(value);
                  }}
                >
                  <SelectTrigger className="h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paid">
                      {language === "ne" ? "भुक्तानी भयो" : "Paid"}
                    </SelectItem>
                    <SelectItem value="partial">
                      {language === "ne" ? "आंशिक" : "Partial"}
                    </SelectItem>
                    <SelectItem value="unpaid">{language === "ne" ? "बाँकी" : "Unpaid"}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsStatusEditDialogOpen(false)}>
              {t("cancel")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === "ne" ? "लेनदेन मेटाउनुहुन्छ?" : "Delete Transaction?"}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {language === "ne"
              ? "के तपाईं पक्का हुनुहुन्छ? यो कार्य फिर्ता गर्न सकिँदैन।"
              : "Are you sure? This action cannot be undone."}
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              {t("cancel")}
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteTransaction.isPending}>
              {deleteTransaction.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

