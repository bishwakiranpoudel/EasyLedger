import * as React from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BSDatePicker } from "./bsDatePicker";
import { useLanguage } from "@/contexts/LanguageContext";
import { BSDate, adToBs, bsToAd, formatBSDate, parseBSDate } from "@/lib/bsDate";

interface DualDateInputProps {
  value?: Date | null;
  onChange?: (date: Date | undefined) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  required?: boolean;
  calendarMode?: "ad" | "bs" | "both";
  displayFormat?: "ad" | "bs" | "both";
}

export function DualDateInput({
  value,
  onChange,
  label,
  placeholder,
  disabled,
  className,
  required,
  calendarMode = "both",
  displayFormat = "both",
}: DualDateInputProps) {
  const { language } = useLanguage();
  const [dateMode, setDateMode] = React.useState<"ad" | "bs">("ad");
  const [adValue, setAdValue] = React.useState<string>(
    value ? format(value, "yyyy-MM-dd") : ""
  );
  const [bsValue, setBsValue] = React.useState<string>("");

  React.useEffect(() => {
    if (value) {
      setAdValue(format(value, "yyyy-MM-dd"));
      const bs = adToBs(value);
      setBsValue(`${bs.year}-${bs.month.toString().padStart(2, "0")}-${bs.day.toString().padStart(2, "0")}`);
    } else {
      setAdValue("");
      setBsValue("");
    }
  }, [value]);

  const handleAdDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateStr = e.target.value;
    setAdValue(dateStr);
    if (dateStr) {
      const date = new Date(dateStr);
      if (!isNaN(date.getTime()) && onChange) {
        onChange(date);
      }
    } else if (onChange) {
      onChange(undefined);
    }
  };

  const handleBSDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateStr = e.target.value;
    setBsValue(dateStr);
    const bs = parseBSDate(dateStr);
    if (bs) {
      const adDate = bsToAd(bs);
      if (onChange) {
        onChange(adDate);
      }
    } else if (!dateStr && onChange) {
      onChange(undefined);
    }
  };

  const handleDatePickerChange = (date: Date | undefined) => {
    if (date && onChange) {
      onChange(date);
    } else if (!date && onChange) {
      onChange(undefined);
    }
  };

  if (calendarMode === "both" && displayFormat === "both") {
    // Full dual calendar with both inputs
    return (
      <div className={cn("space-y-2", className)}>
        {label && (
          <Label>
            {label}
            {required && <span className="text-destructive ml-1">*</span>}
          </Label>
        )}
        <div className="flex gap-2 items-start">
          <div className="flex-1">
            <div className="relative">
              <Input
                type="date"
                value={adValue}
                onChange={handleAdDateChange}
                disabled={disabled}
                className="h-12"
                placeholder={placeholder || (language === "ne" ? "ईस्वी मिति" : "AD Date")}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {language === "ne" ? "ईस्वी" : "AD"}
            </p>
          </div>
          <div className="flex-1">
            <div className="relative">
              <Input
                type="text"
                value={bsValue}
                onChange={handleBSDateChange}
                disabled={disabled}
                className="h-12"
                placeholder={language === "ne" ? "बि.सं. YYYY-MM-DD" : "BS YYYY-MM-DD"}
                pattern="\d{4}-\d{2}-\d{2}"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {language === "ne" ? "बि.सं." : "BS"}
            </p>
          </div>
          <BSDatePicker
            value={value || undefined}
            onChange={handleDatePickerChange}
            disabled={disabled}
            calendarMode="both"
            className="h-12"
          />
        </div>
      </div>
    );
  }

  // Simplified version with picker only
  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <Label>
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}
      <BSDatePicker
        value={value || undefined}
        onChange={handleDatePickerChange}
        disabled={disabled}
        calendarMode={calendarMode}
        placeholder={placeholder || (language === "ne" ? "मिति छान्नुहोस्" : "Select date")}
      />
    </div>
  );
}

