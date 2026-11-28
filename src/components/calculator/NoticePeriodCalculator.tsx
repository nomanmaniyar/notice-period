"use client";

import * as React from "react";
import { addDays } from "date-fns";
import { CalendarClock, CalendarPlus, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useCalculationHistory } from "@/hooks/useCalculationHistory";
import {
  alignToWorkingDay,
  calculateNoticePeriod,
  MAX_NOTICE_DAYS,
  MIN_NOTICE_DAYS,
} from "@/lib/date-calculator";
import {
  formatPickerDate,
  getLocalToday,
  isReasonableCalendarDate,
  parseLocalIsoDate,
} from "@/lib/date-utils";
import { isNonWorkingDay } from "@/lib/holidays";
import {
  NOTICE_PERIOD_PRESETS,
  type CalculationHistoryEntry,
  type CalculationMethod,
  type CalculationMode as CalculationModeType,
  type CalculationResult,
  type CountingConvention,
} from "@/types/calculator";
import { CalculationHistory } from "./CalculationHistory";
import { CalculationMethodSelector } from "./CalculationMethodSelector";
import { CalculationMode } from "./CalculationMode";
import { CalculationResults } from "./CalculationResults";
import { DatePickerInput } from "./DatePickerInput";
import { NoticePeriodSelector } from "./NoticePeriodSelector";

const DEFAULT_LWD_OFFSET_DAYS = 21; // 3 weeks from today
const emptySubscribe = () => () => {};

type NoticePresetValue = "30" | "60" | "90" | "120" | "custom";

const customDaysSchema = z
  .string()
  .trim()
  .min(1, "Please enter a custom notice period.")
  .regex(/^\d+$/, "Notice period must be a whole number.")
  .transform((val) => Number(val))
  .refine(
    (num) => num >= MIN_NOTICE_DAYS && num <= MAX_NOTICE_DAYS,
    `Enter a value between ${MIN_NOTICE_DAYS} and ${MAX_NOTICE_DAYS} days.`
  );

function getDefaultExpectedLwd(): Date {
  return alignToWorkingDay(
    addDays(getLocalToday(), DEFAULT_LWD_OFFSET_DAYS),
    "previous"
  );
}

export function NoticePeriodCalculator() {
  const { history, isLoaded, addEntry, removeEntry, clearHistory } =
    useCalculationHistory();

  const isClient = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Direct React state guarantees synchronous live updates on every click/change.
  const [mode, setMode] = React.useState<CalculationModeType>(
    "find-resignation-date"
  );
  const [dateOverride, setDateOverride] = React.useState<{
    active: boolean;
    date: Date | undefined;
  }>({ active: false, date: undefined });
  const [noticePeriodPreset, setNoticePeriodPreset] =
    React.useState<NoticePresetValue>("90");
  const [customDays, setCustomDays] = React.useState("");
  const [calculationMethod, setCalculationMethod] =
    React.useState<CalculationMethod>("calendar");
  const [countingConvention, setCountingConvention] =
    React.useState<CountingConvention>("exclude-submission");
  const [hasUserInteracted, setHasUserInteracted] = React.useState(false);

  // Used only when jumping calendar view (Today / Reset / Load History).
  const [calendarReset, setCalendarReset] = React.useState<{
    key: number;
    defaultMonth: Date | undefined;
  }>({ key: 0, defaultMonth: undefined });

  const targetDate = React.useMemo(() => {
    if (dateOverride.active) return dateOverride.date;
    if (!isClient) return undefined;
    return getDefaultExpectedLwd();
  }, [dateOverride, isClient]);

  const isCustomNoticePeriod = noticePeriodPreset === "custom";
  const selectedPresetNumber = isCustomNoticePeriod
    ? undefined
    : Number(noticePeriodPreset);

  const customValidation = React.useMemo(() => {
    if (!isCustomNoticePeriod) {
      return { days: Number(noticePeriodPreset), error: undefined };
    }
    if (!customDays.trim()) {
      return { days: null, error: undefined };
    }
    const parsed = customDaysSchema.safeParse(customDays);
    if (!parsed.success) {
      return {
        days: null,
        error: parsed.error.issues[0]?.message ?? "Invalid notice period.",
      };
    }
    return { days: parsed.data, error: undefined };
  }, [isCustomNoticePeriod, noticePeriodPreset, customDays]);

  const validNoticeDays = customValidation.days;
  const customDaysError = customValidation.error;

  // Instant live calculation whenever any input changes
  const result: CalculationResult | null = React.useMemo(() => {
    if (!isReasonableCalendarDate(targetDate) || validNoticeDays === null) {
      return null;
    }
    try {
      return calculateNoticePeriod({
        mode,
        targetDate,
        noticePeriodDays: validNoticeDays,
        calculationMethod,
        countingConvention,
      });
    } catch {
      return null;
    }
  }, [mode, targetDate, validNoticeDays, calculationMethod, countingConvention]);

  // Debounce saving to localStorage only after the user interacts,
  // so page refreshes don't repeatedly log the default calculation.
  React.useEffect(() => {
    if (!result || !hasUserInteracted) return;
    const timer = window.setTimeout(() => {
      addEntry(result);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [result, hasUserInteracted, addEntry]);

  const jumpCalendarTo = (date: Date | undefined) => {
    setCalendarReset((prev) => ({
      key: prev.key + 1,
      defaultMonth: date,
    }));
  };

  const handleModeChange = (nextMode: CalculationModeType) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setHasUserInteracted(true);

    if (targetDate) {
      if (nextMode === "find-resignation-date" && isNonWorkingDay(targetDate)) {
        const aligned = alignToWorkingDay(targetDate, "previous");
        setDateOverride({ active: true, date: aligned });
        toast.info(
          `Adjusted LWD to ${formatPickerDate(aligned)} (next available working weekday).`
        );
      } else {
        setDateOverride({ active: true, date: targetDate });
      }
    }
  };

  const handleDateChange = (date: Date | undefined) => {
    setDateOverride({ active: true, date });
    setHasUserInteracted(Boolean(date));
  };

  const handleReset = () => {
    setMode("find-resignation-date");
    setDateOverride({ active: false, date: undefined });
    setNoticePeriodPreset("90");
    setCustomDays("");
    setCalculationMethod("calendar");
    setCountingConvention("exclude-submission");
    setHasUserInteracted(false);
    jumpCalendarTo(undefined);
  };

  const handleLoadHistoryEntry = (entry: CalculationHistoryEntry) => {
    const parsedTarget = parseLocalIsoDate(entry.selectedDateIso);
    if (!parsedTarget) {
      toast.error("Could not load saved calculation date.");
      return;
    }

    const isPreset = NOTICE_PERIOD_PRESETS.includes(
      entry.noticePeriodDays as (typeof NOTICE_PERIOD_PRESETS)[number]
    );

    setMode(entry.mode);
    setDateOverride({ active: true, date: parsedTarget });
    setNoticePeriodPreset(
      isPreset
        ? (String(entry.noticePeriodDays) as "30" | "60" | "90" | "120")
        : "custom"
    );
    setCustomDays(isPreset ? "" : String(entry.noticePeriodDays));
    setCalculationMethod(entry.calculationMethod);
    setCountingConvention(entry.countingConvention);
    setHasUserInteracted(false);
    jumpCalendarTo(parsedTarget);
    toast.success("Loaded saved calculation.");
  };

  const dateLabel =
    mode === "find-resignation-date"
      ? "Expected Last Working Day"
      : "Resignation Submission Date";

  const dateHelperText =
    mode === "find-resignation-date"
      ? "Weekdays only (excludes holidays)"
      : "Planned submission date";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
      {/* Single-Screen Split Cockpit: Inputs + 2-Month Calendar (Left) + Live Analysis (Right) */}
      <section
        aria-labelledby="calculator-heading"
        className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch"
      >
        <h2 id="calculator-heading" className="sr-only">
          Notice Period Calculator
        </h2>

        {/* Left Pane: Calculator Parameters + Inline 2-Month Calendar */}
        <div className="flex flex-col justify-between rounded-[20px] border border-border bg-card p-3.5 shadow-sm sm:p-4 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <CalculationMode value={mode} onChange={handleModeChange} />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="h-9 shrink-0 gap-1.5 rounded-xl border-border px-2.5 text-xs text-muted-foreground hover:text-heading"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                <span className="hidden sm:inline">Reset</span>
              </Button>
            </div>

            <DatePickerInput
              id="target-date-picker"
              label={dateLabel}
              helperText={dateHelperText}
              value={targetDate}
              onChange={handleDateChange}
              disableNonWorkingDays={mode === "find-resignation-date"}
              calendarKey={calendarReset.key}
              defaultMonth={calendarReset.defaultMonth}
              onJumpToDate={(date) => jumpCalendarTo(date)}
            />

            <NoticePeriodSelector
              value={selectedPresetNumber}
              isCustom={isCustomNoticePeriod}
              customInputValue={customDays}
              onSelectPreset={(days) => {
                setHasUserInteracted(true);
                setNoticePeriodPreset(
                  String(days) as "30" | "60" | "90" | "120"
                );
              }}
              onSelectCustom={() => {
                setHasUserInteracted(true);
                setNoticePeriodPreset("custom");
              }}
              onCustomInputChange={(rawValue) => {
                setHasUserInteracted(true);
                setCustomDays(rawValue);
              }}
              error={customDaysError}
            />

            <div className="border-t border-border/70 pt-2.5">
              <CalculationMethodSelector
                method={calculationMethod}
                onMethodChange={(nextMethod: CalculationMethod) => {
                  setHasUserInteracted(true);
                  setCalculationMethod(nextMethod);
                }}
                convention={countingConvention}
                onConventionChange={(nextConvention: CountingConvention) => {
                  setHasUserInteracted(true);
                  setCountingConvention(nextConvention);
                }}
              />
            </div>
          </div>
        </div>

        {/* Right Pane: Live Analysis (Always Visible Without Scrolling) */}
        <div className="lg:col-span-6">
          {result ? (
            <CalculationResults result={result} />
          ) : (
            <div
              aria-live="polite"
              className="flex h-full min-h-[340px] flex-col items-center justify-center rounded-[20px] border border-dashed border-border bg-card/60 p-8 text-center"
            >
              <div className="flex size-12 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                <CalendarClock className="size-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-heading">
                Live analysis appears here
              </h3>
              <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
                {isCustomNoticePeriod && !validNoticeDays
                  ? "Enter a valid custom notice period (1–365 days) and click any date on the calendar to see your live breakdown."
                  : "Click any date on the calendar to instantly see your resignation date, expected LWD, days remaining, and visual timeline."}
              </p>

              {!targetDate && isClient && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const defaultLwd = getDefaultExpectedLwd();
                    setDateOverride({ active: false, date: undefined });
                    setHasUserInteracted(false);
                    jumpCalendarTo(defaultLwd);
                  }}
                  className="mt-5 h-9 gap-2 rounded-xl border-border bg-background px-4 text-xs font-medium text-heading hover:bg-muted"
                >
                  <CalendarPlus className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Load default (3 weeks from today)</span>
                </Button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Scrollable Secondary Content: Recent Calculations History */}
      <CalculationHistory
        entries={history}
        isLoaded={isLoaded}
        onLoadEntry={handleLoadHistoryEntry}
        onDeleteEntry={removeEntry}
        onClearAll={clearHistory}
      />
    </div>
  );
}
