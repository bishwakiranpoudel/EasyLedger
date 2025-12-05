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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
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
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  CreditCard,
  ArrowDownToLine,
  ArrowUpFromLine,
  Loader2,
  Search,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Calendar,
  Filter,
} from "lucide-react";
import {
  usePayments,
  usePayment,
  useCreatePayment,
  useUpdatePayment,
  useDeletePayment,
  useParties,
  useCreateParty,
} from "@/hooks/useApi";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPaymentSchema, insertPartySchema, type Payment } from "@shared/schema";
import type { z } from "zod";
import { useLocation } from "wouter";
import { format } from "date-fns";
import {
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfDay,
  subDays,
} from "date-fns";
import { BSDatePicker } from "@/components/ui/bsDatePicker";
import { adToBs, formatBSDate } from "@/lib/bsDate";

type PaymentFormData = z.infer<typeof insertPaymentSchema>;
type PartyFormData = z.infer<typeof insertPartySchema>;

const defaultPaymentValues: PaymentFormData = {
  type: "received",
  partyId: "",
  amount: "0",
  paymentMethod: "cash",
  paymentDate: new Date(),
  reference: "",
  notes: "",
};

export default function Payments() {
  const { t, language } = useLanguage();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isQuickAddPartyOpen, setIsQuickAddPartyOpen] = useState(false);
  const [isSelectOpen, setIsSelectOpen] = useState(false);
  const [dialogType, setDialogType] = useState<Payment["type"]>("received");
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState<"all" | "today" | "thisMonth" | "thisYear">("all");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>("all");

  const dateRange = useMemo(() => {
    const now = new Date();
    switch (dateFilter) {
      case "today":
        return { startDate: startOfDay(now), endDate: endOfDay(now) };
      case "thisMonth":
        return { startDate: startOfMonth(now), endDate: endOfDay(now) };
      case "thisYear":
        return { startDate: startOfYear(now), endDate: endOfDay(now) };
      default:
        return {};
    }
  }, [dateFilter]);

  const { data: payments = [], isLoading } = usePayments(dateRange);
  const { data: paymentDetails, isLoading: isLoadingPaymentDetails } = usePayment(
    selectedPayment?.id
  );
  const createPayment = useCreatePayment();
  const updatePayment = useUpdatePayment();
  const deletePayment = useDeletePayment();
  const { data: parties = [] } = useParties();
  const createParty = useCreateParty();

  const paymentForm = useForm<PaymentFormData>({
    resolver: zodResolver(insertPaymentSchema),
    defaultValues: defaultPaymentValues,
  });

  const partyForm = useForm<PartyFormData>({
    resolver: zodResolver(insertPartySchema),
    defaultValues: {
      name: "",
      type: dialogType === "received" ? "customer" : "supplier",
      phone: "",
      panVat: "",
      address: "",
      openingBalance: "0",
      creditLimit: "0",
    },
  });

  const receivedPayments = payments.filter((p) => p.type === "received");
  const paidPayments = payments.filter((p) => p.type === "paid");

  const filteredPayments = useMemo(() => {
    let filtered = dialogType === "received" ? receivedPayments : paidPayments;
    
    if (searchQuery) {
      filtered = filtered.filter((payment) => {
        const partyName = parties.find((p) => p.id === payment.partyId)?.name || "";
        return (
          partyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          payment.reference?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          payment.id.toLowerCase().includes(searchQuery.toLowerCase())
        );
      });
    }

    if (paymentMethodFilter !== "all") {
      filtered = filtered.filter((p) => p.paymentMethod === paymentMethodFilter);
    }

    return filtered.sort(
      (a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime()
    );
  }, [dialogType, receivedPayments, paidPayments, searchQuery, paymentMethodFilter, parties]);

  const totals = useMemo(() => {
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();

    const receivedTotal = receivedPayments
      .filter((payment) => {
        const date = new Date(payment.paymentDate);
        return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
      })
      .reduce((sum, payment) => sum + Number(payment.amount), 0);

    const paidTotal = paidPayments
      .filter((payment) => {
        const date = new Date(payment.paymentDate);
        return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
      })
      .reduce((sum, payment) => sum + Number(payment.amount), 0);

    return { receivedTotal, paidTotal, receivedCount: receivedPayments.length, paidCount: paidPayments.length };
  }, [receivedPayments, paidPayments]);

  const partyOptions = parties.filter((party) =>
    dialogType === "received"
      ? party.type === "customer" || party.type === "both"
      : party.type === "supplier" || party.type === "both",
  );

  const handleSubmit = async (data: PaymentFormData) => {
    try {
      await createPayment.mutateAsync({ ...data, type: dialogType });
      toast({
        title: language === "ne" ? "भुक्तानी सुरक्षित" : "Payment saved",
        description:
          dialogType === "received"
            ? language === "ne"
              ? "जम्मा भुक्तानी थपियो"
              : "Payment received recorded"
            : language === "ne"
              ? "खर्च भुक्तानी थपियो"
              : "Payment made recorded",
      });
      paymentForm.reset(defaultPaymentValues);
      setIsAddDialogOpen(false);
    } catch (error) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description: language === "ne" ? "भुक्तानी सुरक्षित गर्न सकिएन" : "Unable to save payment",
        variant: "destructive",
      });
    }
  };

  const handleUpdate = async (data: PaymentFormData) => {
    if (!selectedPayment) return;
    try {
      await updatePayment.mutateAsync({ id: selectedPayment.id, data });
      toast({
        title: language === "ne" ? "सफलता" : "Success",
        description: language === "ne" ? "भुक्तानी अपडेट भयो" : "Payment updated successfully",
      });
      setIsEditDialogOpen(false);
      setSelectedPayment(null);
    } catch (error) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description: language === "ne" ? "भुक्तानी अपडेट गर्न सकिएन" : "Failed to update payment",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!selectedPayment) return;
    try {
      await deletePayment.mutateAsync(selectedPayment.id);
      toast({
        title: language === "ne" ? "सफलता" : "Success",
        description: language === "ne" ? "भुक्तानी मेटाइयो" : "Payment deleted successfully",
      });
      setIsDeleteDialogOpen(false);
      setSelectedPayment(null);
    } catch (error) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description: language === "ne" ? "भुक्तानी मेटाउन सकिएन" : "Failed to delete payment",
        variant: "destructive",
      });
    }
  };

  const handleQuickAddParty = async (data: PartyFormData) => {
    try {
      const newParty = await createParty.mutateAsync(data);
      toast({
        title: language === "ne" ? "सफलता" : "Success",
        description: language === "ne" ? "पार्टी सफलतापूर्वक थपियो" : "Party created successfully",
      });
      setIsQuickAddPartyOpen(false);
      partyForm.reset({
        name: "",
        type: dialogType === "received" ? "customer" : "supplier",
        phone: "",
        panVat: "",
        address: "",
        openingBalance: "0",
        creditLimit: "0",
      });
      paymentForm.setValue("partyId", newParty.id);
    } catch (error) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description: language === "ne" ? "पार्टी थप्न सकिएन" : "Failed to create party",
        variant: "destructive",
      });
    }
  };

  const handleViewPayment = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsViewDialogOpen(true);
  };

  const handleEditPayment = (payment: Payment) => {
    setSelectedPayment(payment);
    paymentForm.reset({
      type: payment.type,
      partyId: payment.partyId,
      amount: payment.amount,
      paymentMethod: payment.paymentMethod,
      paymentDate: new Date(payment.paymentDate),
      reference: payment.reference || "",
      notes: payment.notes || "",
    });
    setDialogType(payment.type);
    setIsEditDialogOpen(true);
  };

  const handleDeleteClick = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsDeleteDialogOpen(true);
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
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2" data-testid="text-page-title">
            <CreditCard className="h-7 w-7" />
            {t("payments")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === "ne" ? "भुक्तानी रेकर्ड राख्नुहोस्" : "Track payments received and paid"}
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            size="lg"
            onClick={() => {
              setDialogType("received");
              paymentForm.reset({ ...defaultPaymentValues, type: "received" });
              setIsAddDialogOpen(true);
            }}
            data-testid="button-add-payment-received"
          >
            <Plus className="mr-2 h-5 w-5" />
            {t("paymentReceived")}
          </Button>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => {
              setDialogType("paid");
              paymentForm.reset({ ...defaultPaymentValues, type: "paid" });
              setIsAddDialogOpen(true);
            }}
            data-testid="button-add-payment-made"
          >
            <Plus className="mr-2 h-5 w-5" />
            {t("paymentMade")}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-green-100">
              <ArrowDownToLine className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t("paymentReceived")}</p>
              <p className="text-xs text-muted-foreground">{t("thisMonth")}</p>
            </div>
          </div>
          <p className="text-3xl font-bold text-green-600">
            रू {totals.receivedTotal.toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {totals.receivedCount} {language === "ne" ? "भुक्तानीहरू" : "payments"}
          </p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-red-100">
              <ArrowUpFromLine className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t("paymentMade")}</p>
              <p className="text-xs text-muted-foreground">{t("thisMonth")}</p>
            </div>
          </div>
          <p className="text-3xl font-bold text-red-600">
            रू {totals.paidTotal.toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {totals.paidCount} {language === "ne" ? "भुक्तानीहरू" : "payments"}
          </p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-blue-100">
              <ArrowDownToLine className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                {language === "ne" ? "जम्मा जम्मा" : "Total Received"}
              </p>
              <p className="text-xs text-muted-foreground">{language === "ne" ? "सबै समय" : "All Time"}</p>
            </div>
          </div>
          <p className="text-3xl font-bold text-green-600">
            रू {receivedPayments.reduce((sum, p) => sum + Number(p.amount), 0).toLocaleString()}
          </p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-orange-100">
              <ArrowUpFromLine className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                {language === "ne" ? "जम्मा खर्च" : "Total Paid"}
              </p>
              <p className="text-xs text-muted-foreground">{language === "ne" ? "सबै समय" : "All Time"}</p>
            </div>
          </div>
          <p className="text-3xl font-bold text-red-600">
            रू {paidPayments.reduce((sum, p) => sum + Number(p.amount), 0).toLocaleString()}
          </p>
        </Card>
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
          <Select value={dateFilter} onValueChange={(value: typeof dateFilter) => setDateFilter(value)}>
            <SelectTrigger className="h-12 w-full md:w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("all") || "All"}</SelectItem>
              <SelectItem value="today">{language === "ne" ? "आज" : "Today"}</SelectItem>
              <SelectItem value="thisMonth">{language === "ne" ? "यो महिना" : "This Month"}</SelectItem>
              <SelectItem value="thisYear">{language === "ne" ? "यो बर्ष" : "This Year"}</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={paymentMethodFilter}
            onValueChange={setPaymentMethodFilter}
          >
            <SelectTrigger className="h-12 w-full md:w-[180px]">
              <SelectValue placeholder={language === "ne" ? "भुक्तानी विधि" : "Payment Method"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("all") || "All"}</SelectItem>
              <SelectItem value="cash">{t("cash")}</SelectItem>
              <SelectItem value="bank">{t("bank")}</SelectItem>
              <SelectItem value="cheque">{t("cheque")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      <Tabs defaultValue="received" onValueChange={(value) => setDialogType(value as Payment["type"])}>
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="received" data-testid="tab-received">
            {t("paymentReceived")} ({receivedPayments.length})
          </TabsTrigger>
          <TabsTrigger value="paid" data-testid="tab-paid">
            {t("paymentMade")} ({paidPayments.length})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="received" className="mt-6">
          <Card>
            {filteredPayments.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">{t("noRecords")}</div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("date")}</TableHead>
                      <TableHead>{t("selectParty")}</TableHead>
                      <TableHead>{t("paymentMethod")}</TableHead>
                      <TableHead>{t("reference")}</TableHead>
                      <TableHead className="text-right">{t("amount")}</TableHead>
                      <TableHead className="w-[70px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPayments.map((payment) => (
                      <TableRow key={payment.id} className="hover:bg-muted/50">
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              {format(new Date(payment.paymentDate), "MMM dd, yyyy")}
                            </div>
                            <p className="text-xs text-muted-foreground pl-6">
                              {language === "ne" ? "बि.सं." : "BS"}: {formatBSDate(adToBs(new Date(payment.paymentDate)), language)}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <button
                            onClick={() => setLocation("/parties")}
                            className="text-left font-medium hover:underline"
                          >
                            {parties.find((p) => p.id === payment.partyId)?.name || "Unknown"}
                          </button>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{t(payment.paymentMethod)}</Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {payment.reference || "—"}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-semibold text-green-600 tabular-nums">
                          रू {Number(payment.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleViewPayment(payment)}>
                                <Eye className="mr-2 h-4 w-4" />
                                {t("view")}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditPayment(payment)}>
                                <Edit className="mr-2 h-4 w-4" />
                                {t("edit")}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeleteClick(payment)}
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
        </TabsContent>
        <TabsContent value="paid" className="mt-6">
          <Card>
            {filteredPayments.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">{t("noRecords")}</div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("date")}</TableHead>
                      <TableHead>{t("selectParty")}</TableHead>
                      <TableHead>{t("paymentMethod")}</TableHead>
                      <TableHead>{t("reference")}</TableHead>
                      <TableHead className="text-right">{t("amount")}</TableHead>
                      <TableHead className="w-[70px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPayments.map((payment) => (
                      <TableRow key={payment.id} className="hover:bg-muted/50">
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              {format(new Date(payment.paymentDate), "MMM dd, yyyy")}
                            </div>
                            <p className="text-xs text-muted-foreground pl-6">
                              {language === "ne" ? "बि.सं." : "BS"}: {formatBSDate(adToBs(new Date(payment.paymentDate)), language)}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <button
                            onClick={() => setLocation("/parties")}
                            className="text-left font-medium hover:underline"
                          >
                            {parties.find((p) => p.id === payment.partyId)?.name || "Unknown"}
                          </button>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{t(payment.paymentMethod)}</Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {payment.reference || "—"}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-semibold text-red-600 tabular-nums">
                          रू {Number(payment.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleViewPayment(payment)}>
                                <Eye className="mr-2 h-4 w-4" />
                                {t("view")}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditPayment(payment)}>
                                <Edit className="mr-2 h-4 w-4" />
                                {t("edit")}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeleteClick(payment)}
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
        </TabsContent>
      </Tabs>

      {/* Add/Edit Payment Dialog */}
      <Dialog
        open={isAddDialogOpen || isEditDialogOpen}
        onOpenChange={(open) => {
          setIsAddDialogOpen(open);
          setIsEditDialogOpen(open);
          if (!open) {
            setSelectedPayment(null);
            paymentForm.reset(defaultPaymentValues);
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {isEditDialogOpen
                ? language === "ne"
                  ? "भुक्तानी सम्पादन"
                  : "Edit Payment"
                : dialogType === "received"
                  ? t("paymentReceived")
                  : t("paymentMade")}
            </DialogTitle>
          </DialogHeader>
          <form
            onSubmit={paymentForm.handleSubmit(isEditDialogOpen ? handleUpdate : handleSubmit)}
          >
            <div className="grid gap-6 py-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="paymentDate" className="text-base">
                    {t("paymentDate")} *
                  </Label>
                  <BSDatePicker
                    value={
                      paymentForm.watch("paymentDate")
                        ? (paymentForm.watch("paymentDate") instanceof Date
                            ? paymentForm.watch("paymentDate")
                            : new Date(paymentForm.watch("paymentDate")))
                        : new Date()
                    }
                    onChange={(date) => paymentForm.setValue("paymentDate", date || new Date())}
                    placeholder={t("paymentDate")}
                    calendarMode="both"
                    className="h-12"
                  />
                  {paymentForm.formState.errors.paymentDate && (
                    <p className="text-sm text-destructive">
                      {paymentForm.formState.errors.paymentDate.message?.toString()}
                    </p>
                  )}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="party" className="text-base">
                    {t("selectParty")} *
                  </Label>
                  <Select
                    value={paymentForm.watch("partyId")}
                    onValueChange={paymentForm.setValue.bind(null, "partyId")}
                    open={isSelectOpen}
                    onOpenChange={setIsSelectOpen}
                  >
                    <SelectTrigger id="party" className="h-12" data-testid="select-party">
                      <SelectValue placeholder={t("selectParty")} />
                    </SelectTrigger>
                    <SelectContent>
                      {partyOptions.length === 0 ? (
                        <>
                          <SelectItem value="none" disabled>
                            {language === "ne" ? "पहिले पार्टी थप्नुहोस्" : "Add a party first"}
                          </SelectItem>
                          <SelectSeparator />
                          <SelectItem
                            value="__quick_add__"
                            className="text-primary font-medium"
                            onSelect={(e) => {
                              e.preventDefault();
                              setIsSelectOpen(false);
                              setIsQuickAddPartyOpen(true);
                            }}
                          >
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
                          <SelectItem
                            value="__quick_add__"
                            className="text-primary font-medium"
                            onSelect={(e) => {
                              e.preventDefault();
                              setIsSelectOpen(false);
                              setIsQuickAddPartyOpen(true);
                            }}
                          >
                            <Plus className="mr-2 h-4 w-4 inline" />
                            {language === "ne" ? "पार्टी थप्नुहोस्" : "Quick Add Party"}
                          </SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                  {paymentForm.formState.errors.partyId && (
                    <p className="text-sm text-destructive">
                      {paymentForm.formState.errors.partyId.message}
                    </p>
                  )}
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="amount" className="text-base">
                  {t("amount")} *
                </Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0"
                  step="0.01"
                  className="h-12"
                  data-testid="input-amount"
                  {...paymentForm.register("amount")}
                />
                {paymentForm.formState.errors.amount && (
                  <p className="text-sm text-destructive">
                    {paymentForm.formState.errors.amount.message}
                  </p>
                )}
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="paymentMethod" className="text-base">
                    {t("paymentMethod")} *
                  </Label>
                  <Select
                    value={paymentForm.watch("paymentMethod")}
                    onValueChange={paymentForm.setValue.bind(null, "paymentMethod")}
                  >
                    <SelectTrigger id="paymentMethod" className="h-12" data-testid="select-payment-method">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">{t("cash")}</SelectItem>
                      <SelectItem value="bank">{t("bank")}</SelectItem>
                      <SelectItem value="cheque">{t("cheque")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="reference" className="text-base">
                    {t("reference")}
                  </Label>
                  <Input
                    id="reference"
                    placeholder={t("reference")}
                    className="h-12"
                    data-testid="input-reference"
                    {...paymentForm.register("reference")}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="notes" className="text-base">
                  {t("notes")}
                </Label>
                <Textarea
                  id="notes"
                  placeholder={t("notes")}
                  rows={3}
                  data-testid="input-notes"
                  {...paymentForm.register("notes")}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsAddDialogOpen(false);
                  setIsEditDialogOpen(false);
                  paymentForm.reset(defaultPaymentValues);
                }}
                data-testid="button-cancel"
              >
                {t("cancel")}
              </Button>
              <Button
                type="submit"
                data-testid="button-save"
                disabled={createPayment.isPending || updatePayment.isPending}
              >
                {(createPayment.isPending || updatePayment.isPending) && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {t("save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Payment Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {language === "ne" ? "भुक्तानी विवरण" : "Payment Details"}
            </DialogTitle>
          </DialogHeader>
          {selectedPayment && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">{t("date")}</p>
                  <p className="font-medium">
                    {format(new Date(selectedPayment.paymentDate), "PPP")}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {language === "ne" ? "बि.सं." : "BS"}: {formatBSDate(adToBs(new Date(selectedPayment.paymentDate)), language)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("selectParty")}</p>
                  <button
                    onClick={() => {
                      setIsViewDialogOpen(false);
                      setLocation("/parties");
                    }}
                    className="font-medium hover:underline"
                  >
                    {parties.find((p) => p.id === selectedPayment.partyId)?.name || "Unknown"}
                  </button>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("paymentMethod")}</p>
                  <Badge variant="secondary">{t(selectedPayment.paymentMethod)}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("type")}</p>
                  <Badge variant={selectedPayment.type === "received" ? "default" : "secondary"}>
                    {selectedPayment.type === "received" ? t("paymentReceived") : t("paymentMade")}
                  </Badge>
                </div>
                {selectedPayment.reference && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("reference")}</p>
                    <p className="font-medium">{selectedPayment.reference}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-muted-foreground">{t("amount")}</p>
                  <p
                    className={`text-2xl font-bold tabular-nums ${
                      selectedPayment.type === "received" ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    रू {Number(selectedPayment.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
              {selectedPayment.notes && (
                <div>
                  <p className="text-sm text-muted-foreground">{t("notes")}</p>
                  <p className="mt-1">{selectedPayment.notes}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              {t("close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {language === "ne" ? "भुक्तानी मेटाउनुहुन्छ?" : "Delete Payment?"}
            </DialogTitle>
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
            <Button variant="destructive" onClick={handleDelete} disabled={deletePayment.isPending}>
              {deletePayment.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Quick Add Party Dialog */}
      <Dialog open={isQuickAddPartyOpen} onOpenChange={setIsQuickAddPartyOpen}>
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
                onClick={() => {
                  setIsQuickAddPartyOpen(false);
                  partyForm.reset({
                    name: "",
                    type: dialogType === "received" ? "customer" : "supplier",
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
              <Button type="submit" disabled={createParty.isPending}>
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
