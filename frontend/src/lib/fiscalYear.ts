/**
 * Fiscal Year Utilities for Bikram Sambat (BS) Calendar
 * 
 * Nepali Fiscal Year: Baisakh 1 to Chaitra Last (Mid-April to Mid-April)
 * Fiscal Year naming: FY 2080/81 (starts in BS 2080)
 */

import { BSDate, adToBs, bsToAd } from "./bsDate";

export interface FiscalYear {
  year: string; // e.g., "2080/81"
  startDate: Date; // AD start date
  endDate: Date; // AD end date
  bsStart: BSDate;
  bsEnd: BSDate;
}

/**
 * Get fiscal year from a given date
 * Fiscal year starts on Baisakh 1 (around April 13-15)
 */
export function getFiscalYear(date: Date | BSDate): FiscalYear {
  let bsDate: BSDate;
  
  if (date instanceof Date) {
    bsDate = adToBs(date);
  } else {
    bsDate = date;
  }
  
  // Fiscal year starts from Baisakh (month 1)
  // If date is before Baisakh, it belongs to previous fiscal year
  let fiscalYearStart: BSDate;
  let fiscalYearEnd: BSDate;
  
  if (bsDate.month >= 1) {
    // From Baisakh to Chaitra (current year to next year)
    fiscalYearStart = { year: bsDate.year, month: 1, day: 1 }; // Baisakh 1
    fiscalYearEnd = { year: bsDate.year, month: 12, day: 30 }; // Chaitra 30
  } else {
    // Shouldn't happen, but handle edge case
    fiscalYearStart = { year: bsDate.year - 1, month: 1, day: 1 };
    fiscalYearEnd = { year: bsDate.year - 1, month: 12, day: 30 };
  }
  
  // Format fiscal year as "2080/81"
  const yearStr = `${fiscalYearStart.year}/${(fiscalYearStart.year + 1).toString().slice(-2)}`;
  
  return {
    year: yearStr,
    startDate: bsToAd(fiscalYearStart),
    endDate: bsToAd(fiscalYearEnd),
    bsStart: fiscalYearStart,
    bsEnd: fiscalYearEnd,
  };
}

/**
 * Get current fiscal year
 */
export function getCurrentFiscalYear(): FiscalYear {
  return getFiscalYear(new Date());
}

/**
 * Get fiscal year by year string (e.g., "2080/81")
 */
export function getFiscalYearByString(yearStr: string): FiscalYear | null {
  const parts = yearStr.split("/");
  if (parts.length !== 2) return null;
  
  const startYear = parseInt(parts[0], 10);
  if (isNaN(startYear)) return null;
  
  const bsStart: BSDate = { year: startYear, month: 1, day: 1 }; // Baisakh 1
  const bsEnd: BSDate = { year: startYear, month: 12, day: 30 }; // Chaitra 30
  
  return {
    year: yearStr,
    startDate: bsToAd(bsStart),
    endDate: bsToAd(bsEnd),
    bsStart,
    bsEnd,
  };
}

/**
 * Get list of fiscal years (for dropdowns)
 */
export function getFiscalYears(count: number = 10): FiscalYear[] {
  const current = getCurrentFiscalYear();
  const currentStartYear = current.bsStart.year;
  const fiscalYears: FiscalYear[] = [];
  
  for (let i = count - 1; i >= 0; i--) {
    const year = currentStartYear - i;
    const yearStr = `${year}/${(year + 1).toString().slice(-2)}`;
    const fiscalYear = getFiscalYearByString(yearStr);
    if (fiscalYear) {
      fiscalYears.push(fiscalYear);
    }
  }
  
  return fiscalYears;
}

/**
 * Check if a date is within a fiscal year
 */
export function isDateInFiscalYear(date: Date, fiscalYear: FiscalYear): boolean {
  return date >= fiscalYear.startDate && date <= fiscalYear.endDate;
}

/**
 * Get fiscal year quarter for a date
 */
export function getFiscalQuarter(date: Date | BSDate): {
  year: FiscalYear;
  quarter: 1 | 2 | 3 | 4;
  quarterName: string;
} {
  const fiscalYear = getFiscalYear(date);
  let bsDate: BSDate;
  
  if (date instanceof Date) {
    bsDate = adToBs(date);
  } else {
    bsDate = date;
  }
  
  let quarter: 1 | 2 | 3 | 4;
  let quarterName: string;
  
  // Q1: Baisakh, Jestha, Ashadh (1-3)
  // Q2: Shrawan, Bhadra, Aswin (4-6)
  // Q3: Kartik, Mangsir, Poush (7-9)
  // Q4: Magh, Falgun, Chaitra (10-12)
  
  if (bsDate.month >= 1 && bsDate.month <= 3) {
    quarter = 1;
    quarterName = "Q1";
  } else if (bsDate.month >= 4 && bsDate.month <= 6) {
    quarter = 2;
    quarterName = "Q2";
  } else if (bsDate.month >= 7 && bsDate.month <= 9) {
    quarter = 3;
    quarterName = "Q3";
  } else {
    quarter = 4;
    quarterName = "Q4";
  }
  
  return {
    year: fiscalYear,
    quarter,
    quarterName,
  };
}

/**
 * Format fiscal year range for display
 */
export function formatFiscalYearRange(fiscalYear: FiscalYear, language: "ne" | "en" = "en"): string {
  if (language === "ne") {
    return `आर्थिक वर्ष ${fiscalYear.year}`;
  }
  return `FY ${fiscalYear.year}`;
}

