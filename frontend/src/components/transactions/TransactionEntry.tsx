import { useMemo, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  SelectSeparator,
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
  useCreateTransaction,
  useItems,
  useParties,
  useCreateParty,
  useTransactions,
  type PartyWithStats,
} from "@/hooks/useApi";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPartySchema } from "@shared/schema";
import type { z } from "zod";
import type { LucideIcon } from "lucide-react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import type { Transaction } from "@shared/schema";
import { BSDatePicker } from "@/components/ui/bsDatePicker";

type TransactionEntryProps = {
  type: Transaction["type"];
  title: string;
  description: {
    en: string;
    ne: string;
  };
  Icon: LucideIcon;
};

type LineItem = {
  id: string;
  itemId: string;
  quantity: number;
  rate: number;
  amount: number;
};

type PartyFormData = z.infer<typeof insertPartySchema>;

const paymentStatuses: Array<Transaction["paymentStatus"]> = ["paid", "partial", "unpaid"];

export function TransactionEntry({ type, title, description, Icon }: TransactionEntryProps) {
  const { t, language } = useLanguage();
  const { toast } = useToast();

  const [transactionDate, setTransactionDate] = useState<Date>(new Date());
  const [partyId, setPartyId] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<Transaction["paymentStatus"]>("paid");
  const [notes, setNotes] = useState("");
  const [discount, setDiscount] = useState(0);
  const [taxPercent, setTaxPercent] = useState(13);
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [isQuickAddDialogOpen, setIsQuickAddDialogOpen] = useState(false);
  const [isSelectOpen, setIsSelectOpen] = useState(false);

  const { data: parties = [], isLoading: partiesLoading } = useParties();
  const { data: items = [], isLoading: itemsLoading } = useItems();
  const { data: recentTransactions = [] } = useTransactions({ type });
  const createTransaction = useCreateTransaction();
  const createParty = useCreateParty();

  const partyForm = useForm<PartyFormData>({
    resolver: zodResolver(insertPartySchema),
    defaultValues: {
      name: "",
      type: type === "sale" ? "customer" : "supplier",
      phone: "",
      panVat: "",
      address: "",
      openingBalance: "0",
      creditLimit: "0",
    },
  });

  const isLoading = partiesLoading || itemsLoading;

  const partyOptions = useMemo(() => {
    const allowedTypes =
      type === "sale" ? ["customer", "both"] : (["supplier", "both"] as PartyWithStats["type"][]);
    return parties.filter((party) => allowedTypes.includes(party.type));
  }, [parties, type]);

  const subtotal = lineItems.reduce((sum, item) => sum + item.amount, 0);
  const taxAmount = Math.max(((subtotal - discount) * taxPercent) / 100, 0);
  const total = Math.max(subtotal - discount + taxAmount, 0);

  const addLineItem = () => {
    if (items.length === 0) return;
    setLineItems((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        itemId: "",
        quantity: 1,
        rate: 0,
        amount: 0,
      },
    ]);
  };

  const removeLineItem = (id: string) => {
    setLineItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateLineItem = (id: string, field: keyof LineItem, value: string | number) => {
    setLineItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item };
        if (field === "itemId" && typeof value === "string") {
          updated.itemId = value;
          const selectedItem = items.find((i) => i.id === value);
          const rate =
            type === "sale"
              ? Number(selectedItem?.saleRate ?? 0)
              : Number(selectedItem?.purchaseRate ?? 0);
          updated.rate = rate;
          updated.amount = rate * updated.quantity;
        } else if (field === "quantity" && typeof value === "number") {
          updated.quantity = value;
          updated.amount = value * updated.rate;
        } else if (field === "rate" && typeof value === "number") {
          updated.rate = value;
          updated.amount = value * updated.quantity;
        }
        return updated;
      }),
    );
  };

  const resetForm = () => {
    setTransactionDate(new Date());
    setPartyId("");
    setPaymentStatus("paid");
    setNotes("");
    setDiscount(0);
    setTaxPercent(13);
    setLineItems([]);
  };

  const handleQuickAddParty = async (data: PartyFormData) => {
    try {
      const newParty = await createParty.mutateAsync(data);
      toast({
        title: language === "ne" ? "सफलता" : "Success",
        description: language === "ne" ? "पार्टी सफलतापूर्वक थपियो" : "Party created successfully",
      });
      setIsQuickAddDialogOpen(false);
      partyForm.reset({
        name: "",
        type: type === "sale" ? "customer" : "supplier",
        phone: "",
        panVat: "",
        address: "",
        openingBalance: "0",
        creditLimit: "0",
      });
      // Auto-select the newly created party
      setPartyId(newParty.id);
    } catch (error) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description: language === "ne" ? "पार्टी थप्न सकिएन" : "Failed to create party",
        variant: "destructive",
      });
    }
  };

  const handleQuickAddClick = () => {
    // Reset form with correct default type based on transaction type
    partyForm.reset({
      name: "",
      type: type === "sale" ? "customer" : "supplier",
      phone: "",
      panVat: "",
      address: "",
      openingBalance: "0",
      creditLimit: "0",
    });
    setIsQuickAddDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!partyId) {
      toast({
        title: language === "ne" ? "पार्टी छान्नुहोस्" : "Select a party",
        description: language === "ne" ? "कृपया पार्टी छान्नुहोस्" : "Please select a party",
        variant: "destructive",
      });
      return;
    }

    if (lineItems.length === 0) {
      toast({
        title: language === "ne" ? "सामान थप्नुहोस्" : "Add items",
        description:
          language === "ne" ? "कम्तीमा एक लाइन आइटम आवश्यक छ" : "At least one line item is required",
        variant: "destructive",
      });
      return;
    }

    try {
      await createTransaction.mutateAsync({
        type,
        partyId,
        transactionDate: transactionDate instanceof Date ? transactionDate : new Date(transactionDate),
        subtotal: subtotal.toFixed(2),
        discount: discount.toFixed(2),
        taxAmount: taxAmount.toFixed(2),
        totalAmount: total.toFixed(2),
        paymentStatus,
        notes,
        items: lineItems.map((item) => ({
          itemId: item.itemId,
          quantity: item.quantity.toString(),
          rate: item.rate.toString(),
          amount: item.amount.toString(),
        })),
      });

      toast({
        title: language === "ne" ? "सफलता" : "Success",
        description:
          type === "sale"
            ? language === "ne"
              ? "बिक्री रेकर्ड भयो"
              : "Sale recorded"
            : language === "ne"
              ? "खरिद रेकर्ड भयो"
              : "Purchase recorded",
      });

      resetForm();
    } catch (error) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description:
          language === "ne"
            ? "लेनदेन सुरक्षित गर्न सकिएन"
            : "Unable to save transaction",
        variant: "destructive",
      });
    }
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
          <h1 className="flex items-center gap-2 text-2xl font-semibold" data-testid="text-page-title">
            <Icon className="h-7 w-7" />
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === "ne" ? description.ne : description.en}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="lg" className="min-h-12" onClick={resetForm}>
            {language === "ne" ? "रिसेट" : "Reset"}
          </Button>
          <Button
            size="lg"
            className="min-h-12"
            onClick={handleSubmit}
            disabled={createTransaction.isPending}
            data-testid="button-save"
          >
            {createTransaction.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t("save")}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <Card className="p-6">
          <div className="grid gap-6">
            {/* Basic Details */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="date">{t("date")} *</Label>
                <BSDatePicker
                  value={transactionDate}
                  onChange={(date) => setTransactionDate(date || new Date())}
                  placeholder={t("date")}
                  calendarMode="both"
                  className="h-12"
                />
              </div>
              <div className="grid gap-2">
                <Label>{t("selectParty")} *</Label>
                <Select
                  value={partyId === "__quick_add__" ? "" : partyId}
                  onValueChange={(value) => {
                    if (value === "__quick_add__") {
                      setIsSelectOpen(false);
                      handleQuickAddClick();
                    } else {
                      setPartyId(value);
                    }
                  }}
                  open={isSelectOpen}
                  onOpenChange={setIsSelectOpen}
                >
                  <SelectTrigger className="h-12" data-testid="select-party">
                    <SelectValue placeholder={t("selectParty")} />
                  </SelectTrigger>
                  <SelectContent>
                    {partyOptions.length === 0 ? (
                      <>
                        <SelectItem value="none" disabled>
                          {language === "ne" ? "पहिले पार्टी थप्नुहोस्" : "Add a party first"}
                        </SelectItem>
                        <SelectSeparator />
                        <SelectItem value="__quick_add__" className="text-primary font-medium">
                          <Plus className="mr-2 h-4 w-4 inline" />
                          {language === "ne" ? "पार्टी थप्नुहोस्" : "Quick Add Party"}
                        </SelectItem>
                      </>
                    ) : (
                      <>
                        {partyOptions.map((party) => (
                          <SelectItem value={party.id} key={party.id}>
                            {party.name}
                          </SelectItem>
                        ))}
                        <SelectSeparator />
                        <SelectItem value="__quick_add__" className="text-primary font-medium">
                          <Plus className="mr-2 h-4 w-4 inline" />
                          {language === "ne" ? "पार्टी थप्नुहोस्" : "Quick Add Party"}
                        </SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Line Items */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base">
                  {language === "ne" ? "सामानहरू" : "Items"}
                </Label>
                <Button
                  onClick={addLineItem}
                  variant="outline"
                  size="sm"
                  className="min-h-12"
                  data-testid="button-add-item"
                  disabled={items.length === 0}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  {t("addItem")}
                </Button>
              </div>
              {lineItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-md border border-dashed py-10 text-sm text-muted-foreground">
                  {language === "ne" ? "सामान थप्नुहोस्" : "Add line items to begin"}
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[35%]">{t("selectItem")}</TableHead>
                        <TableHead className="w-[15%]">{t("quantity")}</TableHead>
                        <TableHead className="w-[20%]">{t("rate")}</TableHead>
                        <TableHead className="w-[20%] text-right">{t("amount")}</TableHead>
                        <TableHead className="w-[10%]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {lineItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <Select
                              value={item.itemId}
                              onValueChange={(value) => updateLineItem(item.id, "itemId", value)}
                            >
                              <SelectTrigger className="h-11" data-testid={`select-item-${item.id}`}>
                                <SelectValue placeholder={t("selectItem")} />
                              </SelectTrigger>
                              <SelectContent>
                                {items.map((inventoryItem) => (
                                  <SelectItem value={inventoryItem.id} key={inventoryItem.id}>
                                    {inventoryItem.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              step="0.001"
                              value={item.quantity}
                              onChange={(e) =>
                                updateLineItem(item.id, "quantity", Number(e.target.value) || 0)
                              }
                              data-testid={`input-quantity-${item.id}`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={item.rate}
                              onChange={(e) =>
                                updateLineItem(item.id, "rate", Number(e.target.value) || 0)
                              }
                              data-testid={`input-rate-${item.id}`}
                            />
                          </TableCell>
                          <TableCell className="text-right font-semibold tabular-nums">
                            रू {item.amount.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeLineItem(item.id)}
                              data-testid={`button-delete-${item.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="grid gap-4 rounded-md border p-4 md:grid-cols-3">
              <div className="grid gap-2">
                <Label htmlFor="discount">{t("discount")}</Label>
                <Input
                  id="discount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                  className="h-12"
                  data-testid="input-discount"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tax">{t("tax")} (%)</Label>
                <Input
                  id="tax"
                  type="number"
                  min="0"
                  step="0.01"
                  value={taxPercent}
                  onChange={(e) => setTaxPercent(Number(e.target.value) || 0)}
                  className="h-12"
                  data-testid="input-tax"
                />
              </div>
              <div className="grid gap-2">
                <Label>{t("paymentStatus") ?? "Payment Status"}</Label>
                <Select value={paymentStatus} onValueChange={(value: Transaction["paymentStatus"]) => setPaymentStatus(value)}>
                  <SelectTrigger className="h-12" data-testid="select-payment-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentStatuses.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2 rounded-md bg-muted/50 p-4 text-sm">
              <div className="flex justify-between">
                <span>{t("subtotal")}</span>
                <span className="font-semibold tabular-nums">रू {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>{t("discount")}</span>
                <span className="font-semibold tabular-nums text-red-600">- रू {discount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>{t("tax")}</span>
                <span className="font-semibold tabular-nums">रू {taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t pt-2 text-lg">
                <span className="font-semibold">{t("total")}</span>
                <span className="font-bold tabular-nums text-green-600">रू {total.toFixed(2)}</span>
              </div>
            </div>

            {/* Notes */}
            <div className="grid gap-2">
              <Label htmlFor="notes">{t("notes")}</Label>
              <Textarea
                id="notes"
                rows={3}
                placeholder={t("notes")}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                data-testid="input-notes"
              />
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-6">
            <h3 className="mb-4 text-base font-semibold">
              {language === "ne" ? "हालैका लेनदेन" : "Recent transactions"}
            </h3>
            {recentTransactions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {language === "ne" ? "अझै लेनदेन छैन" : "No transactions yet"}
              </p>
            ) : (
              <div className="space-y-4">
                {recentTransactions.slice(0, 5).map((txn) => (
                  <div key={txn.id} className="rounded-md border p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">
                          {parties.find((party) => party.id === txn.partyId)?.name || "—"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(txn.transactionDate).toLocaleDateString()}
                        </p>
                      </div>
                      <p className="text-lg font-semibold tabular-nums">
                        रू {Number(txn.totalAmount).toLocaleString()}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {language === "ne" ? "स्थिति" : "Status"}: {txn.paymentStatus}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Quick Add Party Dialog */}
      <Dialog open={isQuickAddDialogOpen} onOpenChange={setIsQuickAddDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {language === "ne" ? "पार्टी थप्नुहोस्" : "Quick Add Party"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={partyForm.handleSubmit(handleQuickAddParty)}>
            <div className="grid gap-6 py-4">
              <div className="grid gap-2">
                <Label htmlFor="quick-party-name" className="text-base">
                  {t("partyName")} *
                </Label>
                <Input
                  id="quick-party-name"
                  placeholder={t("partyName")}
                  className="h-12"
                  {...partyForm.register("name")}
                />
                {partyForm.formState.errors.name && (
                  <p className="text-sm text-destructive">{partyForm.formState.errors.name.message}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="quick-party-type" className="text-base">
                  {t("partyType")} *
                </Label>
                <Select
                  value={partyForm.watch("type")}
                  onValueChange={(value) => partyForm.setValue("type", value as PartyFormData["type"])}
                >
                  <SelectTrigger id="quick-party-type" className="h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="customer">{t("customer")}</SelectItem>
                    <SelectItem value="supplier">{t("supplier")}</SelectItem>
                    <SelectItem value="both">{t("both")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="quick-party-phone" className="text-base">
                    {t("phone")}
                  </Label>
                  <Input
                    id="quick-party-phone"
                    placeholder="98XXXXXXXX"
                    className="h-12"
                    {...partyForm.register("phone")}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="quick-party-pan-vat" className="text-base">
                    {t("panVat")}
                  </Label>
                  <Input
                    id="quick-party-pan-vat"
                    placeholder={t("panVat")}
                    className="h-12"
                    {...partyForm.register("panVat")}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="quick-party-address" className="text-base">
                  {t("address")}
                </Label>
                <Input
                  id="quick-party-address"
                  placeholder={t("address")}
                  className="h-12"
                  {...partyForm.register("address")}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="min-h-12"
                onClick={() => {
                  setIsQuickAddDialogOpen(false);
                  partyForm.reset({
                    name: "",
                    type: type === "sale" ? "customer" : "supplier",
                    phone: "",
                    panVat: "",
                    address: "",
                    openingBalance: "0",
                    creditLimit: "0",
                  });
                }}
              >
                {t("cancel")}
              </Button>
              <Button type="submit" className="min-h-12" disabled={createParty.isPending}>
                {createParty.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t("save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}


