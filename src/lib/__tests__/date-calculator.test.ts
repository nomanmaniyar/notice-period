import { describe, expect, it } from "vitest";
import {
  alignToWorkingDay,
  calculateNoticePeriod,
  DateCalculationError,
  formatCalculationSummaryText,
} from "../date-calculator";
import { formatFullDate, parseLocalIsoDate, toLocalIsoDate } from "../date-utils";
import { getPublicHolidayName, isNonWorkingDay } from "../holidays";

function d(iso: string): Date {
  const parsed = parseLocalIsoDate(iso);
  if (!parsed) throw new Error(`Invalid test date: ${iso}`);
  return parsed;
}

describe("date-calculator", () => {
  describe("Prompt benchmark cases (Calendar Days, exclusive convention)", () => {
    it("Test 1: LWD 15 December 2026, 90 days -> 16 September 2026", () => {
      const result = calculateNoticePeriod({
        mode: "find-resignation-date",
        targetDate: d("2026-12-15"),
        noticePeriodDays: 90,
        calculationMethod: "calendar",
        countingConvention: "exclude-submission",
        referenceDate: d("2026-11-28"),
      });

      expect(toLocalIsoDate(result.resignationDate)).toBe("2026-09-16");
      expect(formatFullDate(result.resignationDate)).toBe("16 September 2026");
      expect(result.daysRemainingUntilLwd).toBe(17);
      expect(result.totalCalendarDaysDifference).toBe(90);
    });

    it("Test 2: LWD 1 January 2027, 90 days -> 3 October 2026", () => {
      const result = calculateNoticePeriod({
        mode: "find-resignation-date",
        targetDate: d("2027-01-01"),
        noticePeriodDays: 90,
        calculationMethod: "calendar",
        countingConvention: "exclude-submission",
      });

      expect(toLocalIsoDate(result.resignationDate)).toBe("2026-10-03");
      expect(formatFullDate(result.resignationDate)).toBe("3 October 2026");
    });

    it("Test 3: LWD 31 March 2027, 90 days -> 31 December 2026", () => {
      const result = calculateNoticePeriod({
        mode: "find-resignation-date",
        targetDate: d("2027-03-31"),
        noticePeriodDays: 90,
        calculationMethod: "calendar",
        countingConvention: "exclude-submission",
      });

      expect(toLocalIsoDate(result.resignationDate)).toBe("2026-12-31");
      expect(formatFullDate(result.resignationDate)).toBe("31 December 2026");
    });

    it("Test 4: LWD 15 December 2026, 30 days -> 15 November 2026", () => {
      const result = calculateNoticePeriod({
        mode: "find-resignation-date",
        targetDate: d("2026-12-15"),
        noticePeriodDays: 30,
        calculationMethod: "calendar",
        countingConvention: "exclude-submission",
      });

      expect(toLocalIsoDate(result.resignationDate)).toBe("2026-11-15");
      expect(formatFullDate(result.resignationDate)).toBe("15 November 2026");
    });
  });

  describe("LWD weekday & public holiday enforcement", () => {
    it("adjusts a Saturday LWD (3 weeks from 28 Nov 2026 = 19 Dec 2026) to Friday 18 Dec 2026", () => {
      const aligned = alignToWorkingDay(d("2026-12-19"), "previous");
      expect(toLocalIsoDate(aligned)).toBe("2026-12-18");

      const result = calculateNoticePeriod({
        mode: "find-resignation-date",
        targetDate: d("2026-12-19"),
        noticePeriodDays: 90,
        calculationMethod: "calendar",
        countingConvention: "exclude-submission",
        referenceDate: d("2026-11-28"),
      });

      expect(toLocalIsoDate(result.expectedLwd)).toBe("2026-12-18");
      expect(result.expectedLwdDayOfWeek).toBe("Friday");
      expect(result.lwdAdjustmentReason).toBe("Saturday");
      expect(toLocalIsoDate(result.resignationDate)).toBe("2026-09-19");
    });

    it("adjusts a Sunday LWD to Friday", () => {
      const result = calculateNoticePeriod({
        mode: "find-lwd",
        targetDate: d("2026-09-21"),
        noticePeriodDays: 90,
        calculationMethod: "calendar",
        countingConvention: "exclude-submission",
      });

      // 2026-09-21 + 90 days = 2026-12-20 (Sunday) -> adjusted to Friday 2026-12-18
      expect(toLocalIsoDate(result.expectedLwd)).toBe("2026-12-18");
      expect(result.expectedLwdDayOfWeek).toBe("Friday");
      expect(result.lwdAdjustmentReason).toBe("Sunday");
    });

    it("adjusts a public holiday LWD (25 Dec 2026 Christmas Day) to Thursday 24 Dec 2026", () => {
      expect(getPublicHolidayName(d("2026-12-25"))).toBe("Christmas Day");
      expect(isNonWorkingDay(d("2026-12-25"))).toBe(true);

      const result = calculateNoticePeriod({
        mode: "find-lwd",
        targetDate: d("2026-09-26"),
        noticePeriodDays: 90,
        calculationMethod: "calendar",
        countingConvention: "exclude-submission",
      });

      // 2026-09-26 + 90 days = 2026-12-25 (Christmas Day, Friday) -> Thursday 2026-12-24
      expect(toLocalIsoDate(result.expectedLwd)).toBe("2026-12-24");
      expect(result.expectedLwdDayOfWeek).toBe("Thursday");
      expect(result.lwdAdjustmentReason).toBe("Christmas Day");
    });
  });

  describe("Standard presets and custom notice periods", () => {
    it.each([
      { days: 30, expected: "2026-11-15" },
      { days: 60, expected: "2026-10-16" },
      { days: 90, expected: "2026-09-16" },
      { days: 120, expected: "2026-08-17" },
      { days: 45, expected: "2026-10-31" },
      { days: 1, expected: "2026-12-14" },
      { days: 365, expected: "2025-12-15" },
    ])("calculates $days calendar days before 2026-12-15 -> $expected", ({ days, expected }) => {
      const result = calculateNoticePeriod({
        mode: "find-resignation-date",
        targetDate: d("2026-12-15"),
        noticePeriodDays: days,
        calculationMethod: "calendar",
        countingConvention: "exclude-submission",
      });

      expect(toLocalIsoDate(result.resignationDate)).toBe(expected);
    });
  });

  describe("Inclusive counting convention (submission date counts as day 1)", () => {
    it("counts submission date as day 1 in find-resignation-date mode", () => {
      const result = calculateNoticePeriod({
        mode: "find-resignation-date",
        targetDate: d("2026-12-15"),
        noticePeriodDays: 90,
        calculationMethod: "calendar",
        countingConvention: "include-submission",
      });

      expect(toLocalIsoDate(result.resignationDate)).toBe("2026-09-17");
      expect(result.totalCalendarDaysDifference).toBe(89);
    });

    it("returns the same date when notice period is 1 day and inclusive", () => {
      const result = calculateNoticePeriod({
        mode: "find-lwd",
        targetDate: d("2026-12-15"),
        noticePeriodDays: 1,
        calculationMethod: "calendar",
        countingConvention: "include-submission",
      });

      expect(toLocalIsoDate(result.expectedLwd)).toBe("2026-12-15");
    });

    it("is consistent between forward and reverse modes for inclusive counting", () => {
      const forward = calculateNoticePeriod({
        mode: "find-lwd",
        targetDate: d("2026-09-17"),
        noticePeriodDays: 90,
        calculationMethod: "calendar",
        countingConvention: "include-submission",
      });
      expect(toLocalIsoDate(forward.expectedLwd)).toBe("2026-12-15");

      const reverse = calculateNoticePeriod({
        mode: "find-resignation-date",
        targetDate: forward.expectedLwd,
        noticePeriodDays: 90,
        calculationMethod: "calendar",
        countingConvention: "include-submission",
      });
      expect(toLocalIsoDate(reverse.resignationDate)).toBe("2026-09-17");
    });
  });

  describe("Working days calculations (excluding Saturday and Sunday)", () => {
    it("excludes weekends when finding resignation date", () => {
      // 2026-12-18 is Friday. 5 business days back (exclusive) -> Friday 2026-12-11
      const result = calculateNoticePeriod({
        mode: "find-resignation-date",
        targetDate: d("2026-12-18"),
        noticePeriodDays: 5,
        calculationMethod: "working",
        countingConvention: "exclude-submission",
      });

      expect(toLocalIsoDate(result.resignationDate)).toBe("2026-12-11");
      expect(result.resignationDayOfWeek).toBe("Friday");
      expect(result.expectedLwdDayOfWeek).toBe("Friday");
    });

    it("excludes weekends when finding LWD", () => {
      // 2026-12-11 is Friday + 5 business days -> Friday 2026-12-18
      const result = calculateNoticePeriod({
        mode: "find-lwd",
        targetDate: d("2026-12-11"),
        noticePeriodDays: 5,
        calculationMethod: "working",
        countingConvention: "exclude-submission",
      });

      expect(toLocalIsoDate(result.expectedLwd)).toBe("2026-12-18");
    });

    it("supports inclusive working day counting consistently in both modes", () => {
      // Mon 2026-12-14 inclusive 5 working days -> Mon..Fri = Fri 2026-12-18 (4 business steps)
      const forward = calculateNoticePeriod({
        mode: "find-lwd",
        targetDate: d("2026-12-14"),
        noticePeriodDays: 5,
        calculationMethod: "working",
        countingConvention: "include-submission",
      });
      expect(toLocalIsoDate(forward.expectedLwd)).toBe("2026-12-18");
      expect(forward.totalWorkingDaysInSpan).toBe(5);

      const reverse = calculateNoticePeriod({
        mode: "find-resignation-date",
        targetDate: d("2026-12-18"),
        noticePeriodDays: 5,
        calculationMethod: "working",
        countingConvention: "include-submission",
      });
      expect(toLocalIsoDate(reverse.resignationDate)).toBe("2026-12-14");
    });
  });

  describe("Leap years, month-end dates, and year transitions", () => {
    it("handles leap year 2028 correctly (31 March 2028 - 90 days = 1 January 2028)", () => {
      const result = calculateNoticePeriod({
        mode: "find-resignation-date",
        targetDate: d("2028-03-31"),
        noticePeriodDays: 90,
        calculationMethod: "calendar",
        countingConvention: "exclude-submission",
      });

      expect(toLocalIsoDate(result.resignationDate)).toBe("2028-01-01");
    });

    it("handles Feb 29 leap day forward and reverse consistently", () => {
      const forward = calculateNoticePeriod({
        mode: "find-lwd",
        targetDate: d("2028-02-29"),
        noticePeriodDays: 30,
        calculationMethod: "calendar",
        countingConvention: "exclude-submission",
      });
      expect(toLocalIsoDate(forward.expectedLwd)).toBe("2028-03-30");

      const reverse = calculateNoticePeriod({
        mode: "find-resignation-date",
        targetDate: forward.expectedLwd,
        noticePeriodDays: 30,
        calculationMethod: "calendar",
        countingConvention: "exclude-submission",
      });
      expect(toLocalIsoDate(reverse.resignationDate)).toBe("2028-02-29");
    });

    it("handles month-end transitions (Jan 31 + 30 days -> Mar 2 in non-leap year)", () => {
      const forward = calculateNoticePeriod({
        mode: "find-lwd",
        targetDate: d("2027-01-31"),
        noticePeriodDays: 30,
        calculationMethod: "calendar",
        countingConvention: "exclude-submission",
      });
      expect(toLocalIsoDate(forward.expectedLwd)).toBe("2027-03-02");
    });

    it("handles year transitions cleanly", () => {
      const forward = calculateNoticePeriod({
        mode: "find-lwd",
        targetDate: d("2026-11-15"),
        noticePeriodDays: 60,
        calculationMethod: "calendar",
        countingConvention: "exclude-submission",
      });
      expect(toLocalIsoDate(forward.expectedLwd)).toBe("2027-01-14");
    });
  });

  describe("Validation and error handling", () => {
    it("throws on invalid date", () => {
      expect(() =>
        calculateNoticePeriod({
          mode: "find-resignation-date",
          targetDate: new Date("invalid"),
          noticePeriodDays: 90,
          calculationMethod: "calendar",
          countingConvention: "exclude-submission",
        })
      ).toThrow(DateCalculationError);
    });

    it("throws on empty/missing date", () => {
      expect(() =>
        calculateNoticePeriod({
          mode: "find-resignation-date",
          targetDate: undefined as unknown as Date,
          noticePeriodDays: 90,
          calculationMethod: "calendar",
          countingConvention: "exclude-submission",
        })
      ).toThrow(DateCalculationError);
    });

    it.each([0, -10, 366, 90.5, NaN])("throws on invalid notice period: %s", (days) => {
      expect(() =>
        calculateNoticePeriod({
          mode: "find-resignation-date",
          targetDate: d("2026-12-15"),
          noticePeriodDays: days,
          calculationMethod: "calendar",
          countingConvention: "exclude-submission",
        })
      ).toThrow(DateCalculationError);
    });

    it("rejects impossible calendar dates in parseLocalIsoDate", () => {
      expect(parseLocalIsoDate("2027-02-29")).toBeNull();
      expect(parseLocalIsoDate("not-a-date")).toBeNull();
    });
  });

  describe("Clipboard text formatting", () => {
    it("formats the exact summary expected for copying", () => {
      const result = calculateNoticePeriod({
        mode: "find-resignation-date",
        targetDate: d("2026-12-15"),
        noticePeriodDays: 90,
        calculationMethod: "calendar",
        countingConvention: "exclude-submission",
      });

      expect(formatCalculationSummaryText(result)).toBe(
        [
          "NOTICE PERIOD CALCULATION",
          "",
          "Expected Last Working Day: 15 December 2026",
          "Notice Period: 90 Calendar Days",
          "Calculated Resignation Submission Date: 16 September 2026",
          "Calculation Convention: Exclude Submission Date",
          "",
          "Note: This is a hypothetical calculation and does not confirm actual resignation submission or HR approval.",
        ].join("\n")
      );
    });
  });
});
