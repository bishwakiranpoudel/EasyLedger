/**
 * Bikram Sambat (BS) Date Conversion Utility
 * 
 * Bikram Sambat is the official calendar of Nepal.
 * - Year starts on Baisakh 1 (around April 13-15 in Gregorian calendar)
 * - Fiscal year: Baisakh to Chaitra
 * - Months: Baisakh, Jestha, Ashadh, Shrawan, Bhadra, Aswin, Kartik, Mangsir, Poush, Magh, Falgun, Chaitra
 */

export interface BSDate {
  year: number;
  month: number; // 1-12 (Baisakh = 1, Chaitra = 12)
  day: number;
}

export interface ADDate {
  year: number;
  month: number; // 1-12 (January = 1, December = 12)
  day: number;
}

// BS month names in Nepali and English
export const BS_MONTHS = [
  { ne: "बैशाख", en: "Baisakh", num: 1 },
  { ne: "जेठ", en: "Jestha", num: 2 },
  { ne: "असार", en: "Ashadh", num: 3 },
  { ne: "श्रावण", en: "Shrawan", num: 4 },
  { ne: "भाद्र", en: "Bhadra", num: 5 },
  { ne: "असोज", en: "Aswin", num: 6 },
  { ne: "कार्तिक", en: "Kartik", num: 7 },
  { ne: "मंसिर", en: "Mangsir", num: 8 },
  { ne: "पौष", en: "Poush", num: 9 },
  { ne: "माघ", en: "Magh", num: 10 },
  { ne: "फाल्गुन", en: "Falgun", num: 11 },
  { ne: "चैत्र", en: "Chaitra", num: 12 },
];

// Days in each BS month (approximate - varies by year)
const BS_MONTH_DAYS = [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30];

// Reference point: BS 2000 Baisakh 1 = AD 1943 April 14
const BS_REFERENCE_YEAR = 2000;
const BS_REFERENCE_MONTH = 1; // Baisakh
const BS_REFERENCE_DAY = 1;
const AD_REFERENCE_YEAR = 1943;
const AD_REFERENCE_MONTH = 4; // April
const AD_REFERENCE_DAY = 14;

/**
 * Convert BS date to AD (Gregorian) date
 */
export function bsToAd(bs: BSDate): Date {
  // Calculate total days from BS reference date
  let totalDays = 0;
  
  // Add days from years
  const yearsDiff = bs.year - BS_REFERENCE_YEAR;
  totalDays += yearsDiff * 365.25; // Approximate year length
  
  // Add days from months (approximate)
  for (let i = 1; i < bs.month; i++) {
    totalDays += BS_MONTH_DAYS[i - 1] || 30;
  }
  
  // Add days
  totalDays += bs.day - 1;
  
  // Calculate AD date from reference
  const adDate = new Date(AD_REFERENCE_YEAR, AD_REFERENCE_MONTH - 1, AD_REFERENCE_DAY);
  adDate.setDate(adDate.getDate() + Math.floor(totalDays));
  
  return adDate;
}

/**
 * Convert AD (Gregorian) date to BS date
 */
export function adToBs(adDate: Date | string): BSDate {
  const date = typeof adDate === "string" ? new Date(adDate) : adDate;
  
  // Calculate days difference from AD reference
  const adRef = new Date(AD_REFERENCE_YEAR, AD_REFERENCE_MONTH - 1, AD_REFERENCE_DAY);
  const diffTime = date.getTime() - adRef.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  // Approximate BS date calculation
  const approximateYears = Math.floor(diffDays / 365.25);
  let bsYear = BS_REFERENCE_YEAR + approximateYears;
  
  let remainingDays = diffDays - Math.floor(approximateYears * 365.25);
  
  // Find month and day
  let bsMonth = 1; // Start with Baisakh
  let bsDay = 1;
  
  // Adjust for BS year start (around mid-April)
  const adMonth = date.getMonth() + 1;
  const adDay = date.getDate();
  
  // Simple approximation: if before mid-April, it's previous BS year
  if (adMonth < 4 || (adMonth === 4 && adDay < 14)) {
    bsYear -= 1;
    bsMonth = 10; // Start from Magh (rough approximation)
  }
  
  // More accurate calculation using lookup table
  // For production, use a proper conversion library with lookup tables
  // This is a simplified version
  
  // Calculate month from day of year
  let dayOfYear = Math.floor(remainingDays);
  
  for (let i = 0; i < 12; i++) {
    const monthDays = BS_MONTH_DAYS[i];
    if (dayOfYear < monthDays) {
      bsMonth = i + 1;
      bsDay = dayOfYear + 1;
      break;
    }
    dayOfYear -= monthDays;
  }
  
  // Adjust for actual year start
  if (bsMonth > 9) {
    bsYear += 1;
  }
  
  return {
    year: bsYear,
    month: bsMonth,
    day: bsDay,
  };
}

/**
 * Format BS date string
 */
export function formatBSDate(bs: BSDate, language: "ne" | "en" = "en"): string {
  const monthName = BS_MONTHS[bs.month - 1]?.[language] || `${bs.month}`;
  return `${monthName} ${bs.day}, ${bs.year}`;
}

/**
 * Format BS date in numeric format (YYYY-MM-DD)
 */
export function formatBSDateNumeric(bs: BSDate): string {
  const year = bs.year.toString().padStart(4, "0");
  const month = bs.month.toString().padStart(2, "0");
  const day = bs.day.toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Parse BS date from numeric string (YYYY-MM-DD)
 */
export function parseBSDate(dateString: string): BSDate | null {
  const parts = dateString.split("-");
  if (parts.length !== 3) return null;
  
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);
  
  if (isNaN(year) || isNaN(month) || isNaN(day)) return null;
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > 32) return null;
  
  return { year, month, day };
}

/**
 * Get current BS date
 */
export function getCurrentBSDate(): BSDate {
  return adToBs(new Date());
}

/**
 * Validate BS date
 */
export function isValidBSDate(bs: BSDate): boolean {
  if (bs.year < 1970 || bs.year > 2100) return false;
  if (bs.month < 1 || bs.month > 12) return false;
  
  const maxDays = BS_MONTH_DAYS[bs.month - 1] || 30;
  if (bs.day < 1 || bs.day > maxDays) return false;
  
  return true;
}

/**
 * Get BS month name
 */
export function getBSMonthName(month: number, language: "ne" | "en" = "en"): string {
  return BS_MONTHS[month - 1]?.[language] || `Month ${month}`;
}

/**
 * Get days in BS month (approximate)
 */
export function getDaysInBSMonth(month: number): number {
  return BS_MONTH_DAYS[month - 1] || 30;
}

