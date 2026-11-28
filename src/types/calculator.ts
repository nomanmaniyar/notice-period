export type CalculationMode = "find-resignation-date" | "find-lwd";

export type CalculationMethod = "calendar" | "working";

export type CountingConvention = "exclude-submission" | "include-submission";

export const NOTICE_PERIOD_PRESETS = [30, 60, 90, 120] as const;

export interface CalculationInput {
  mode: CalculationMode;
  targetDate: Date;
  noticePeriodDays: number;
  calculationMethod: CalculationMethod;
  countingConvention: CountingConvention;
  referenceDate?: Date;
}

export interface CalculationResult {
  mode: CalculationMode;
  resignationDate: Date;
  expectedLwd: Date;
  rawExpectedLwd?: Date;
  lwdAdjustmentReason?: string;
  noticePeriodDays: number;
  calculationMethod: CalculationMethod;
  countingConvention: CountingConvention;
  daysRemainingUntilLwd: number;
  totalCalendarDaysDifference: number;
  totalWorkingDaysInSpan: number;
  resignationDayOfWeek: string;
  expectedLwdDayOfWeek: string;
}

export interface CalculationHistoryEntry {
  id: string;
  mode: CalculationMode;
  selectedDateIso: string;
  noticePeriodDays: number;
  calculationMethod: CalculationMethod;
  countingConvention: CountingConvention;
  resultDateIso: string;
  resignationDateIso: string;
  expectedLwdIso: string;
  createdAtIso: string;
}
