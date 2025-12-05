import { useState } from "react";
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
import { Label } from "@/components/ui/label";
import { Plus, Search, User, Building2, Loader2 } from "lucide-react";
import { useParties, useCreateParty, usePartyLedger, type PartyWithStats } from "@/hooks/useApi";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPartySchema } from "@shared/schema";
import type { z } from "zod";
import { ScrollArea } from "@/components/ui/scroll-area";

type PartyFormData = z.infer<typeof insertPartySchema>;

export default function Parties() {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isLedgerDialogOpen, setIsLedgerDialogOpen] = useState(false);
  const [activeParty, setActiveParty] = useState<PartyWithStats | null>(null);

  const { data: parties, isLoading } = useParties();
  const createParty = useCreateParty();
  const { data: ledgerData, isLoading: isLedgerLoading } = usePartyLedger(activeParty?.id);

  const form = useForm<PartyFormData>({
    resolver: zodResolver(insertPartySchema),
    defaultValues: {
      name: "",
      type: "customer",
      phone: "",
      panVat: "",
      address: "",
      openingBalance: "0",
      creditLimit: "0",
    },
  });

  const handleSubmit = async (data: PartyFormData) => {
    try {
      await createParty.mutateAsync(data);
      toast({
        title: language === "ne" ? "सफलता" : "Success",
        description: language === "ne" ? "पार्टी सफलतापूर्वक थपियो" : "Party created successfully",
      });
      setIsAddDialogOpen(false);
      form.reset();
    } catch (error) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description: language === "ne" ? "पार्टी थप्न सकिएन" : "Failed to create party",
        variant: "destructive",
      });
    }
  };

  const filteredParties = parties?.filter((party) =>
    party.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (party.phone && party.phone.includes(searchQuery))
  ) || [];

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
            {t("parties")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === "ne" ? "ग्राहक र आपूर्तिकर्ताहरू" : "Manage customers and suppliers"}
          </p>
        </div>
        <Button
          size="lg"
          className="min-h-12"
          onClick={() => setIsAddDialogOpen(true)}
          data-testid="button-add-party"
        >
          <Plus className="mr-2 h-5 w-5" />
          {t("addParty")}
        </Button>
      </div>

      {/* Search */}
      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t("search") + "..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-12 pl-10"
            data-testid="input-search"
          />
        </div>
      </Card>

      {/* Parties List */}
      <div className="grid gap-4">
        {filteredParties.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground">
              {searchQuery
                ? t("noRecords")
                : language === "ne"
                ? "पहिलो पार्टी थप्नुहोस्"
                : "Add your first party"}
            </p>
          </Card>
        ) : (
          filteredParties.map((party) => {
            const formattedBalance = Number(party.balance ?? 0);
            const balanceColor =
              formattedBalance >= 0 ? "text-emerald-600" : "text-red-600";
            return (
              <Card key={party.id} className="p-6 hover-elevate" data-testid={`card-party-${party.id}`}>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-md bg-muted">
                      {party.type === "supplier" ? (
                        <Building2 className="h-6 w-6 text-muted-foreground" />
                      ) : (
                        <User className="h-6 w-6 text-muted-foreground" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-semibold">{party.name}</h3>
                        <Badge variant="secondary">{t(party.type)}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{party.phone}</p>
                      <p className="text-xs text-muted-foreground">
                        {language === "ne" ? "अन्तिम कारोबार" : "Last activity"}:{" "}
                        {party.lastTransactionDate
                          ? new Date(party.lastTransactionDate).toLocaleDateString()
                          : language === "ne"
                            ? "रेकर्ड छैन"
                            : "No record"}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    <div className="text-right">
                      <p className="text-xs uppercase text-muted-foreground">{t("totalDue")}</p>
                      <p className={`text-xl font-semibold tabular-nums ${balanceColor}`}>
                        {formattedBalance >= 0 ? "रू " : "- रू "}
                        {Math.abs(formattedBalance).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="min-h-12"
                      data-testid={`button-view-${party.id}`}
                      onClick={() => {
                        setActiveParty(party);
                        setIsLedgerDialogOpen(true);
                      }}
                    >
                      {t("view")}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Add/Edit Party Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">{t("addParty")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(handleSubmit)}>
            <div className="grid gap-6 py-4">
              <div className="grid gap-2">
                <Label htmlFor="partyName" className="text-base">
                  {t("partyName")} *
                </Label>
                <Input
                  id="partyName"
                  placeholder={t("partyName")}
                  className="h-12"
                  data-testid="input-party-name"
                  {...form.register("name")}
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="partyType" className="text-base">
                  {t("partyType")} *
                </Label>
                <Select
                  value={form.watch("type")}
                  onValueChange={(value) => form.setValue("type", value)}
                >
                  <SelectTrigger id="partyType" className="h-12" data-testid="select-party-type">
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
                  <Label htmlFor="phone" className="text-base">
                    {t("phone")}
                  </Label>
                  <Input
                    id="phone"
                    placeholder="98XXXXXXXX"
                    className="h-12"
                    data-testid="input-phone"
                    {...form.register("phone")}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="panVat" className="text-base">
                    {t("panVat")}
                  </Label>
                  <Input
                    id="panVat"
                    placeholder={t("panVat")}
                    className="h-12"
                    data-testid="input-pan-vat"
                    {...form.register("panVat")}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="address" className="text-base">
                  {t("address")}
                </Label>
                <Input
                  id="address"
                  placeholder={t("address")}
                  className="h-12"
                  data-testid="input-address"
                  {...form.register("address")}
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="openingBalance" className="text-base">
                    {t("openingBalance")}
                  </Label>
                  <Input
                    id="openingBalance"
                    type="number"
                    placeholder="0"
                    className="h-12"
                    data-testid="input-opening-balance"
                    {...form.register("openingBalance")}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="creditLimit" className="text-base">
                    {t("creditLimit")}
                  </Label>
                  <Input
                    id="creditLimit"
                    type="number"
                    placeholder="0"
                    className="h-12"
                    data-testid="input-credit-limit"
                    {...form.register("creditLimit")}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="min-h-12"
                onClick={() => {
                  setIsAddDialogOpen(false);
                  form.reset();
                }}
                data-testid="button-cancel"
              >
                {t("cancel")}
              </Button>
              <Button type="submit" className="min-h-12" disabled={createParty.isPending} data-testid="button-save">
                {createParty.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t("save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Party Ledger Dialog */}
      <Dialog
        open={isLedgerDialogOpen}
        onOpenChange={(open) => {
          setIsLedgerDialogOpen(open);
          if (!open) {
            setActiveParty(null);
          }
        }}
      >
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {activeParty ? `${activeParty.name} — ${t("partyLedger")}` : t("partyLedger")}
            </DialogTitle>
          </DialogHeader>
          {isLedgerLoading || !ledgerData ? (
            <div className="flex h-48 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid gap-4 rounded-md border p-4 md:grid-cols-3">
                <div>
                  <p className="text-xs uppercase text-muted-foreground">{t("totalDue")}</p>
                  <p className={`text-2xl font-semibold tabular-nums ${ledgerData.balance >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                    {ledgerData.balance >= 0 ? "रू " : "- रू "}
                    {Math.abs(ledgerData.balance).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase text-muted-foreground">{t("openingBalance")}</p>
                  <p className="text-lg font-semibold tabular-nums">
                    रू {Number(activeParty?.openingBalance ?? 0).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase text-muted-foreground">{t("creditLimit")}</p>
                  <p className="text-lg font-semibold tabular-nums">
                    रू {Number(activeParty?.creditLimit ?? 0).toLocaleString()}
                  </p>
                </div>
              </div>
              <div>
                <h4 className="mb-3 text-base font-semibold">
                  {language === "ne" ? "हालैका प्रविष्टिहरू" : "Recent activity"}
                </h4>
                <ScrollArea className="max-h-80">
                  <div className="space-y-3 pr-2">
                    {ledgerData.entries.slice(-10).reverse().map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between rounded-md border p-3 text-sm"
                      >
                        <div>
                          <p className="font-medium">{entry.description || entry.reference}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(entry.date).toLocaleDateString()} · {t(entry.type)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p
                            className={`text-base font-semibold tabular-nums ${
                              entry.direction === "debit" ? "text-emerald-600" : "text-red-600"
                            }`}
                          >
                            {entry.direction === "debit" ? "+ " : "- "}
                            {entry.amount.toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {t("total")}: रू {entry.balanceAfter.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                    {ledgerData.entries.length === 0 && (
                      <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                        {language === "ne" ? "कुनै लेजर प्रविष्टि छैन" : "No ledger entries yet"}
                      </p>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLedgerDialogOpen(false)}>
              {t("close") ?? "Close"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
