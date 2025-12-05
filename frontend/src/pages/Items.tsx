import { useEffect, useMemo, useState } from "react";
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
import { Label } from "@/components/ui/label";
import { Plus, Search, Package, AlertTriangle, Loader2 } from "lucide-react";
import { useItems, useCreateItem, useUpdateItem } from "@/hooks/useApi";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertItemSchema, type Item } from "@shared/schema";
import type { z } from "zod";

type ItemFormData = z.infer<typeof insertItemSchema>;

const defaultValues: ItemFormData = {
  name: "",
  unit: "",
  currentStock: "0",
  purchaseRate: "0",
  saleRate: "0",
  reorderLevel: "0",
};

export default function Items() {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  const { data: items = [], isLoading } = useItems();
  const createItem = useCreateItem();
  const updateItem = useUpdateItem();

  const form = useForm<ItemFormData>({
    resolver: zodResolver(insertItemSchema),
    defaultValues,
  });

  useEffect(() => {
    if (selectedItem) {
      form.reset({
        name: selectedItem.name,
        unit: selectedItem.unit,
        currentStock: selectedItem.currentStock,
        purchaseRate: selectedItem.purchaseRate,
        saleRate: selectedItem.saleRate,
        reorderLevel: selectedItem.reorderLevel ?? "0",
      });
    } else {
      form.reset(defaultValues);
    }
  }, [selectedItem, form]);

  const handleSubmit = async (data: ItemFormData) => {
    try {
      if (selectedItem) {
        await updateItem.mutateAsync({ id: selectedItem.id, data });
        toast({
          title: language === "ne" ? "सफलता" : "Success",
          description: language === "ne" ? "सामान अद्यावधिक भयो" : "Item updated successfully",
        });
      } else {
        await createItem.mutateAsync(data);
        toast({
          title: language === "ne" ? "सफलता" : "Success",
          description: language === "ne" ? "सामान थपियो" : "Item added successfully",
        });
      }
      setIsDialogOpen(false);
      setSelectedItem(null);
    } catch (error) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description: language === "ne" ? "कार्य सम्पन्न हुन सकेन" : "Unable to perform action",
        variant: "destructive",
      });
    }
  };

  const filteredItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.unit.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [items, searchQuery],
  );

  const lowStockCount = items.filter(
    (item) => Number(item.currentStock) <= Number(item.reorderLevel ?? 0),
  ).length;
  const totalSkus = items.length;
  const totalStockQty = items.reduce((sum, item) => sum + Number(item.currentStock || 0), 0);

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
            {t("items")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === "ne" ? "स्टक व्यवस्थापन" : "Manage inventory and stock"}
          </p>
        </div>
        <Button
          size="lg"
          className="min-h-12"
          onClick={() => {
            setSelectedItem(null);
            setIsDialogOpen(true);
          }}
          data-testid="button-add-item"
        >
          <Plus className="mr-2 h-5 w-5" />
          {language === "ne" ? "सामान थप्नुहोस्" : "Add Item"}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">{language === "ne" ? "कुल सामान" : "Total Items"}</p>
          <p className="text-3xl font-bold tabular-nums">{totalSkus}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">{language === "ne" ? "कम स्टक" : "Low Stock"}</p>
          <p className="text-3xl font-bold text-amber-600 tabular-nums">{lowStockCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">{language === "ne" ? "कुल परिमाण" : "Total Quantity"}</p>
          <p className="text-3xl font-bold tabular-nums">{totalStockQty.toLocaleString()}</p>
        </Card>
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

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground">{t("noRecords")}</Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const currentStock = Number(item.currentStock ?? 0);
            const reorderLevel = Number(item.reorderLevel ?? 0);
            const isLowStock = currentStock <= reorderLevel;
            return (
              <Card key={item.id} className="p-6 hover-elevate" data-testid={`card-item-${item.id}`}>
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-md bg-muted">
                        <Package className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">{item.name}</h3>
                        <p className="text-sm text-muted-foreground">{item.unit}</p>
                      </div>
                    </div>
                    {isLowStock && (
                      <Badge variant="secondary" className="bg-amber-100 text-amber-700">
                        <AlertTriangle className="mr-1 h-3 w-3" />
                        {language === "ne" ? "कम स्टक" : "Low"}
                      </Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t pt-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">{t("currentStock")}</p>
                      <p className={`text-xl font-bold tabular-nums ${isLowStock ? "text-amber-600" : ""}`}>
                        {currentStock.toLocaleString()} {item.unit}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{t("saleRate")}</p>
                      <p className="text-xl font-bold tabular-nums">
                        रू {Number(item.saleRate).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">{t("purchaseRate")}</p>
                      <p className="text-lg font-semibold tabular-nums">
                        रू {Number(item.purchaseRate).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{t("reorderLevel")}</p>
                      <p className="text-lg font-semibold tabular-nums">{reorderLevel.toLocaleString()}</p>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full"
                    data-testid={`button-edit-${item.id}`}
                    onClick={() => {
                      setSelectedItem(item);
                      setIsDialogOpen(true);
                    }}
                  >
                    {t("edit")}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add/Edit Item Dialog */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setSelectedItem(null);
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {selectedItem
                ? language === "ne"
                  ? "सामान सम्पादन"
                  : "Edit Item"
                : language === "ne"
                  ? "सामान थप्नुहोस्"
                  : "Add Item"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(handleSubmit)}>
            <div className="grid gap-6 py-4">
              <div className="grid gap-2">
                <Label htmlFor="itemName" className="text-base">
                  {t("itemName")} *
                </Label>
                <Input
                  id="itemName"
                  placeholder={t("itemName")}
                  className="h-12"
                  data-testid="input-item-name"
                  {...form.register("name")}
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="unit" className="text-base">
                  {t("unit")} *
                </Label>
                <Input
                  id="unit"
                  placeholder={language === "ne" ? "जस्तै: kg, piece, liter" : "e.g., kg, piece, liter"}
                  className="h-12"
                  data-testid="input-unit"
                  {...form.register("unit")}
                />
                {form.formState.errors.unit && (
                  <p className="text-sm text-destructive">{form.formState.errors.unit.message}</p>
                )}
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="currentStock" className="text-base">
                    {t("currentStock")} *
                  </Label>
                  <Input
                    id="currentStock"
                    type="number"
                    placeholder="0"
                    step="0.001"
                    className="h-12"
                    data-testid="input-current-stock"
                    {...form.register("currentStock")}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="reorderLevel" className="text-base">
                    {t("reorderLevel")}
                  </Label>
                  <Input
                    id="reorderLevel"
                    type="number"
                    placeholder="0"
                    step="0.001"
                    className="h-12"
                    data-testid="input-reorder-level"
                    {...form.register("reorderLevel")}
                  />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="purchaseRate" className="text-base">
                    {t("purchaseRate")} *
                  </Label>
                  <Input
                    id="purchaseRate"
                    type="number"
                    placeholder="0"
                    step="0.01"
                    className="h-12"
                    data-testid="input-purchase-rate"
                    {...form.register("purchaseRate")}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="saleRate" className="text-base">
                    {t("saleRate")} *
                  </Label>
                  <Input
                    id="saleRate"
                    type="number"
                    placeholder="0"
                    step="0.01"
                    className="h-12"
                    data-testid="input-sale-rate"
                    {...form.register("saleRate")}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  setSelectedItem(null);
                }}
                data-testid="button-cancel"
              >
                {t("cancel")}
              </Button>
              <Button type="submit" data-testid="button-save" disabled={createItem.isPending || updateItem.isPending}>
                {(createItem.isPending || updateItem.isPending) && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {t("save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
