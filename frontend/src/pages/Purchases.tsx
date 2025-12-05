import { useLanguage } from "@/contexts/LanguageContext";
import { ShoppingBag } from "lucide-react";
import { TransactionEntry } from "@/components/transactions/TransactionEntry";

export default function Purchases() {
  const { t } = useLanguage();
  return (
    <TransactionEntry
      type="purchase"
      title={t("purchases")}
      description={{
        en: "Record new purchase transaction",
        ne: "नयाँ खरिद लेनदेन",
      }}
      Icon={ShoppingBag}
    />
  );
}


