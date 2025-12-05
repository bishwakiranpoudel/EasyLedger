import { useLanguage } from "@/contexts/LanguageContext";
import { ShoppingCart } from "lucide-react";
import { TransactionEntry } from "@/components/transactions/TransactionEntry";

export default function Sales() {
  const { t } = useLanguage();
  return (
    <TransactionEntry
      type="sale"
      title={t("sales")}
      description={{
        en: "Record new sales transaction",
        ne: "नयाँ बिक्री लेनदेन",
      }}
      Icon={ShoppingCart}
    />
  );
}
