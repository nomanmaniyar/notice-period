import {
  addBusinessDays,
  addDays,
  differenceInCalendarDays,
  format,
  isValid,
  subBusinessDays,
  subDays,
} from "date-fns";
import type {
  CalculationInput,
  CalculationMethod,
  CalculationMode,
  CalculationResult,
  CountingConvention,
} from "@/types/calculator";
import { formatFullDate, isReasonableCalendarDate, toLocalCalendarDate } from "./date-utils";
import { getNonWorkingDayReason, isNonWorkingDay } from "./holidays";

export const MIN_NOTICE_DAYS = 1;
export const MAX_NOTICE_DAYS = 365;

export class DateCalculationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DateCalculationError";
  }
}

/**
 * Validates notice period duration (integer between 1 and 365 inclusive).
 */
export function validateNoticePeriodDays(days: number): number {
  if (typeof days !== "number" || !Number.isFinite(days) || !Number.isInteger(days)) {
    throw new DateCalculationError("Notice period must be a whole number of days.");
  }
  if (days < MIN_NOTICE_DAYS || days > MAX_NOTICE_DAYS) {
    throw new DateCalculationError(
      `Notice period must be between ${MIN_NOTICE_DAYS} and ${MAX_NOTICE_DAYS} days.`
    );
  }
  return days;
}

/**
 * Adjusts a date to a valid weekday (Mon–Fri) that is not a public holiday.
 * Defaults to moving backward to the preceding working day so LWD does not
 * fall on a Saturday, Sunday, or public holiday.
 */
export function alignToWorkingDay(
  date: Date,
  direction: "previous" | "next" = "previous"
): Date {
  let cursor = toLocalCalendarDate(date);
  let safetyCounter = 0;
  while (isNonWorkingDay(cursor) && safetyCounter < 30) {
    cursor = toLocalCalendarDate(
      direction === "previous" ? subDays(cursor, 1) : addDays(cursor, 1)
    );
    safetyCounter += 1;
  }
  return cursor;
}

/**
 * Computes the effective number of steps to add or subtract based on the
 * selected counting convention. When the submission date counts as day one,
 * the span requires one fewer day offset.
 */
function getEffectiveDayStepCount(
  noticePeriodDays: number,
  countingConvention: CountingConvention
): number {
  return countingConvention === "include-submission"
    ? noticePeriodDays - 1
    : noticePeriodDays;
}

/**
 * Counts working days (excluding Sat, Sun, and public holidays) across the span.
 */
function countWorkingDaysInSpan(
  resignationDate: Date,
  expectedLwd: Date,
  countingConvention: CountingConvention
): number {
  const start = toLocalCalendarDate(resignationDate);
  const end = toLocalCalendarDate(expectedLwd);
  if (end < start) return 0;

  let count = 0;
  let cursor =
    countingConvention === "include-submission" ? start : addDays(start, 1);

  while (cursor <= end) {
    if (!isNonWorkingDay(cursor)) {
      count += 1;
    }
    cursor = addDays(cursor, 1);
  }
  return count;
}

/**
 * Calculates the hypothetical resignation submission date or expected Last Working Day (LWD).
 * Ensures the resulting Last Working Day is always a weekday (never Saturday, Sunday,
 * or a public holiday).
 */
export function calculateNoticePeriod(input: CalculationInput): CalculationResult {
  const {
    mode,
    targetDate,
    noticePeriodDays,
    calculationMethod,
    countingConvention,
    referenceDate,
  } = input;

  if (!isReasonableCalendarDate(targetDate)) {
    throw new DateCalculationError("Please select a valid date.");
  }

  const validNoticeDays = validateNoticePeriodDays(noticePeriodDays);
  const normalizedInputDate = toLocalCalendarDate(targetDate);
  const stepCount = getEffectiveDayStepCount(validNoticeDays, countingConvention);

  let resignationDate: Date;
  let expectedLwd: Date;
  let rawExpectedLwd: Date | undefined;
  let lwdAdjustmentReason: string | undefined;

  if (mode === "find-resignation-date") {
    const rawLwd = normalizedInputDate;
    const adjustedLwd = alignToWorkingDay(rawLwd, "previous");
    if (differenceInCalendarDays(rawLwd, adjustedLwd) !== 0) {
      rawExpectedLwd = rawLwd;
      lwdAdjustmentReason = getNonWorkingDayReason(rawLwd) ?? undefined;
    }
    expectedLwd = adjustedLwd;

    if (calculationMethod === "calendar") {
      resignationDate = toLocalCalendarDate(subDays(expectedLwd, stepCount));
    } else {
      resignationDate = toLocalCalendarDate(subBusinessDays(expectedLwd, stepCount));
    }
  } else {
    resignationDate = normalizedInputDate;
    const rawLwd =
      calculationMethod === "calendar"
        ? toLocalCalendarDate(addDays(resignationDate, stepCount))
        : toLocalCalendarDate(addBusinessDays(resignationDate, stepCount));

    const adjustedLwd = alignToWorkingDay(rawLwd, "previous");
    if (differenceInCalendarDays(rawLwd, adjustedLwd) !== 0) {
      rawExpectedLwd = rawLwd;
      lwdAdjustmentReason = getNonWorkingDayReason(rawLwd) ?? undefined;
    }
    expectedLwd = adjustedLwd;
  }

  if (!isValid(resignationDate) || !isValid(expectedLwd)) {
    throw new DateCalculationError("Unable to compute a valid date range.");
  }

  const today = referenceDate ? toLocalCalendarDate(referenceDate) : toLocalCalendarDate(new Date());
  const daysRemainingUntilLwd = differenceInCalendarDays(expectedLwd, today);
  const totalCalendarDaysDifference = differenceInCalendarDays(expectedLwd, resignationDate);
  const totalWorkingDaysInSpan = countWorkingDaysInSpan(
    resignationDate,
    expectedLwd,
    countingConvention
  );

  return {
    mode,
    resignationDate,
    expectedLwd,
    rawExpectedLwd,
    lwdAdjustmentReason,
    noticePeriodDays: validNoticeDays,
    calculationMethod,
    countingConvention,
    daysRemainingUntilLwd,
    totalCalendarDaysDifference,
    totalWorkingDaysInSpan,
    resignationDayOfWeek: format(resignationDate, "EEEE"),
    expectedLwdDayOfWeek: format(expectedLwd, "EEEE"),
  };
}

/**
 * Formats a calculation result as clean readable text for clipboard sharing.
 */
export function formatCalculationSummaryText(result: CalculationResult): string {
  const methodLabel =
    result.calculationMethod === "calendar" ? "Calendar Days" : "Working Days";
  const conventionLabel =
    result.countingConvention === "exclude-submission"
      ? "Exclude Submission Date"
      : "Include Submission Date";

  const primaryLine =
    result.mode === "find-resignation-date"
      ? `Calculated Resignation Submission Date: ${formatFullDate(result.resignationDate)}`
      : `Estimated Last Working Day: ${formatFullDate(result.expectedLwd)}`;

  const inputLine =
    result.mode === "find-resignation-date"
      ? `Expected Last Working Day: ${formatFullDate(result.expectedLwd)}`
      : `Resignation Submission Date: ${formatFullDate(result.resignationDate)}`;

  return [
    "NOTICE PERIOD CALCULATION",
    "",
    inputLine,
    `Notice Period: ${result.noticePeriodDays} ${methodLabel}`,
    primaryLine,
    `Calculation Convention: ${conventionLabel}`,
    "",
    "Note: This is a hypothetical calculation and does not confirm actual resignation submission or HR approval.",
  ].join("\n");
}

export function getCalculationModeLabel(mode: CalculationMode): string {
  return mode === "find-resignation-date"
    ? "Find Resignation Date"
    : "Find Last Working Day";
}

export function getCalculationMethodLabel(method: CalculationMethod): string {
  return method === "calendar" ? "Calendar Days" : "Working Days";
}

export function getCountingConventionLabel(convention: CountingConvention): string {
  return convention === "exclude-submission"
    ? "Exclude submission date"
    : "Include submission date";
}
