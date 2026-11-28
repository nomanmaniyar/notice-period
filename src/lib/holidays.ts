import { isWeekend } from "date-fns";
import { toLocalCalendarDate, toLocalIsoDate } from "./date-utils";

/**
 * Official Indian Central Government Gazetted Public Holidays (DoPT) for 2026 & 2027,
 * plus fixed national/public holidays for all other years.
 */
const GAZETTED_HOLIDAYS_BY_ISO: Record<string, string> = {
  // 2026
  "2026-01-26": "Republic Day",
  "2026-03-04": "Holi",
  "2026-03-21": "Id-ul-Fitr",
  "2026-03-26": "Ram Navami",
  "2026-03-31": "Mahavir Jayanti",
  "2026-04-03": "Good Friday",
  "2026-05-01": "Buddha Purnima",
  "2026-05-27": "Id-ul-Zuha (Bakrid)",
  "2026-07-26": "Muharram",
  "2026-08-15": "Independence Day",
  "2026-08-26": "Milad-un-Nabi",
  "2026-09-04": "Janmashtami",
  "2026-10-02": "Mahatma Gandhi Jayanti",
  "2026-10-20": "Dussehra",
  "2026-11-08": "Diwali",
  "2026-11-24": "Guru Nanak's Birthday",
  "2026-12-25": "Christmas Day",

  // 2027
  "2027-01-26": "Republic Day",
  "2027-03-10": "Id-ul-Fitr",
  "2027-03-23": "Holi",
  "2027-03-26": "Good Friday",
  "2027-04-15": "Ram Navami",
  "2027-04-19": "Mahavir Jayanti",
  "2027-05-17": "Id-ul-Zuha (Bakrid)",
  "2027-05-20": "Buddha Purnima",
  "2027-06-16": "Muharram",
  "2027-08-15": "Independence Day / Milad-un-Nabi",
  "2027-08-25": "Janmashtami",
  "2027-10-02": "Mahatma Gandhi Jayanti",
  "2027-10-09": "Dussehra",
  "2027-10-29": "Diwali",
  "2027-11-14": "Guru Nanak's Birthday",
  "2027-12-25": "Christmas Day",
};

const FIXED_ANNUAL_HOLIDAYS: Record<string, string> = {
  "01-26": "Republic Day",
  "08-15": "Independence Day",
  "10-02": "Mahatma Gandhi Jayanti",
  "12-25": "Christmas Day",
};

/**
 * Returns the public holiday name for the given local calendar date, or null.
 */
export function getPublicHolidayName(date: Date): string | null {
  const normalized = toLocalCalendarDate(date);
  const iso = toLocalIsoDate(normalized);
  if (iso in GAZETTED_HOLIDAYS_BY_ISO) {
    return GAZETTED_HOLIDAYS_BY_ISO[iso];
  }
  const monthDay = iso.slice(5);
  return FIXED_ANNUAL_HOLIDAYS[monthDay] ?? null;
}

/**
 * Returns true when the given date is a public holiday.
 */
export function isPublicHoliday(date: Date): boolean {
  return getPublicHolidayName(date) !== null;
}

/**
 * Returns true when the given date falls on Saturday, Sunday, or a public holiday.
 */
export function isNonWorkingDay(date: Date): boolean {
  const normalized = toLocalCalendarDate(date);
  return isWeekend(normalized) || isPublicHoliday(normalized);
}

/**
 * Returns a human-readable reason if the date is a weekend or public holiday.
 */
export function getNonWorkingDayReason(date: Date): string | null {
  const normalized = toLocalCalendarDate(date);
  const holiday = getPublicHolidayName(normalized);
  const day = normalized.getDay();
  if (holiday && (day === 0 || day === 6)) {
    return `${holiday} & ${day === 6 ? "Saturday" : "Sunday"}`;
  }
  if (holiday) return holiday;
  if (day === 6) return "Saturday";
  if (day === 0) return "Sunday";
  return null;
}
