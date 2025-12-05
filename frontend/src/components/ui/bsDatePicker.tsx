import * as React from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BSDate,
  BS_MONTHS,
  adToBs,
  bsToAd,
  formatBSDate,
  formatBSDateNumeric,
  parseBSDate,
  getDaysInBSMonth,
  isValidBSDate,
  getCurrentBSDate,
} from "@/lib/bsDate";
import { useLanguage } from "@/contexts/LanguageContext";

interface BSDatePickerProps {
  value?: Date | null;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  calendarMode?: "ad" | "bs" | "both";
}

export function BSDatePicker({
  value,
  onChange,
  placeholder,
  disabled,
  className,
  calendarMode = "both",
}: BSDatePickerProps) {
  const { language } = useLanguage();
  const [open, setOpen] = React.useState(false);
  const [mode, setMode] = React.useState<"ad" | "bs">("ad");
  const [bsDate, setBsDate] = React.useState<BSDate | null>(
    value ? adToBs(value) : null
  );
  const [selectedMonth, setSelectedMonth] = React.useState<number>(
    bsDate?.month || getCurrentBSDate().month
  );
  const [selectedYear, setSelectedYear] = React.useState<number>(
    bsDate?.year || getCurrentBSDate().year
  );

  React.useEffect(() => {
    if (value) {
      const converted = adToBs(value);
      setBsDate(converted);
      setSelectedMonth(converted.month);
      setSelectedYear(converted.year);
    }
  }, [value]);

  const handleDateSelect = (date: Date | undefined) => {
    if (date && onChange) {
      onChange(date);
      setOpen(false);
    }
  };

  const handleBSDateSelect = (day: number) => {
    const newBSDate: BSDate = {
      year: selectedYear,
      month: selectedMonth,
      day,
    };
    
    if (isValidBSDate(newBSDate)) {
      setBsDate(newBSDate);
      const adDate = bsToAd(newBSDate);
      if (onChange) {
        onChange(adDate);
      }
      setOpen(false);
    }
  };

  const handleModeToggle = () => {
    setMode(mode === "ad" ? "bs" : "ad");
  };

  const displayValue = React.useMemo(() => {
    if (!value) return placeholder;
    
    if (mode === "bs" && bsDate) {
      return formatBSDate(bsDate, language);
    }
    
    return format(value, "PPP");
  }, [value, bsDate, mode, language, placeholder]);

  const navigateBSMonth = (direction: "prev" | "next") => {
    if (direction === "next") {
      if (selectedMonth === 12) {
        setSelectedMonth(1);
        setSelectedYear(selectedYear + 1);
      } else {
        setSelectedMonth(selectedMonth + 1);
      }
    } else {
      if (selectedMonth === 1) {
        setSelectedMonth(12);
        setSelectedYear(selectedYear - 1);
      } else {
        setSelectedMonth(selectedMonth - 1);
      }
    }
  };

  const renderBSCalendar = () => {
    const daysInMonth = getDaysInBSMonth(selectedMonth);
    const monthName = BS_MONTHS[selectedMonth - 1]?.[language] || "";
    const weekDays = language === "ne" 
      ? ["आइत", "सोम", "मंगल", "बुध", "बिहि", "शुक्र", "शनि"]
      : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    // Calculate first day of month (simplified)
    const firstDay = 1;
    const days: (number | null)[] = [];
    
    // Add empty cells for days before month start
    for (let i = 0; i < (firstDay - 1) % 7; i++) {
      days.push(null);
    }
    
    // Add all days of month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }

    return (
      <div className="p-3">
        {/* Month/Year Selector */}
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() => navigateBSMonth("prev")}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2">
            <Select
              value={selectedMonth.toString()}
              onValueChange={(val) => setSelectedMonth(parseInt(val, 10))}
            >
              <SelectTrigger className="w-[120px] h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BS_MONTHS.map((month) => (
                  <SelectItem key={month.num} value={month.num.toString()}>
                    {month[language]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={selectedYear.toString()}
              onValueChange={(val) => setSelectedYear(parseInt(val, 10))}
            >
              <SelectTrigger className="w-[100px] h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 50 }, (_, i) => {
                  const year = getCurrentBSDate().year - 25 + i;
                  return (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() => navigateBSMonth("next")}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Calendar Grid */}
        <div className="space-y-2">
          {/* Week Days */}
          <div className="grid grid-cols-7 gap-1">
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center text-xs font-medium text-muted-foreground h-9 flex items-center justify-center"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((day, index) => {
              if (day === null) {
                return <div key={index} className="h-9" />;
              }

              const isSelected =
                bsDate?.year === selectedYear &&
                bsDate?.month === selectedMonth &&
                bsDate?.day === day;
              const isToday =
                getCurrentBSDate().year === selectedYear &&
                getCurrentBSDate().month === selectedMonth &&
                getCurrentBSDate().day === day;

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleBSDateSelect(day)}
                  className={cn(
                    "h-9 w-9 text-sm rounded-md hover:bg-accent hover:text-accent-foreground",
                    isSelected &&
                      "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                    isToday && !isSelected && "bg-accent text-accent-foreground"
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !value && "text-muted-foreground",
            className
          )}
          disabled={disabled}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {displayValue}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        {calendarMode === "both" && (
          <div className="flex border-b">
            <Button
              variant={mode === "ad" ? "default" : "ghost"}
              className="flex-1 rounded-none"
              onClick={handleModeToggle}
              size="sm"
            >
              {language === "ne" ? "ईस्वी" : "AD"}
            </Button>
            <Button
              variant={mode === "bs" ? "default" : "ghost"}
              className="flex-1 rounded-none"
              onClick={handleModeToggle}
              size="sm"
            >
              {language === "ne" ? "बि.सं." : "BS"}
            </Button>
          </div>
        )}
        
        {mode === "ad" ? (
          <Calendar
            mode="single"
            selected={value || undefined}
            onSelect={handleDateSelect}
            initialFocus
          />
        ) : (
          renderBSCalendar()
        )}
      </PopoverContent>
    </Popover>
  );
}

