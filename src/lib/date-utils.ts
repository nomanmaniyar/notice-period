import { format, isValid, startOfDay } from "date-fns";

/**
 * Normalizes a Date to local midnight so time-of-day and DST/timezone offsets
 * never skew calendar day arithmetic.
 */
export function toLocalCalendarDate(date: Date): Date {
  if (!isValid(date)) {
    throw new Error("Invalid date provided.");
  }
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Parses a YYYY-MM-DD string into a local calendar Date without UTC shifting.
 */
export function parseLocalIsoDate(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const parsed = new Date(year, month - 1, day);
  if (
    !isValid(parsed) ||
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

/**
 * Formats a Date as YYYY-MM-DD in the user's local calendar.
 */
export function toLocalIsoDate(date: Date): string {
  const normalized = toLocalCalendarDate(date);
  return format(normalized, "yyyy-MM-dd");
}

/**
 * Formats a Date in compact picker format (e.g. "15 Dec 2026").
 */
export function formatPickerDate(date: Date): string {
  return format(toLocalCalendarDate(date), "dd MMM yyyy");
}

/**
 * Formats a Date in full readable format (e.g. "16 September 2026").
 */
export function formatFullDate(date: Date): string {
  return format(toLocalCalendarDate(date), "d MMMM yyyy");
}

/**
 * Returns today's date normalized to local midnight.
 */
export function getLocalToday(): Date {
  return startOfDay(new Date());
}

/**
 * Validates that a Date is valid and within a practical calendar range.
 */
export function isReasonableCalendarDate(date: Date | undefined | null): date is Date {
  if (!date || !(date instanceof Date) || !isValid(date)) {
    return false;
  }
  const year = date.getFullYear();
  return year >= 1900 && year <= 2100;
}
