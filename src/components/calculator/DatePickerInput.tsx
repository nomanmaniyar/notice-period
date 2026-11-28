"use client";

import * as React from "react";
import { CalendarIcon, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { alignToWorkingDay } from "@/lib/date-calculator";
import { formatPickerDate, getLocalToday } from "@/lib/date-utils";
import { getNonWorkingDayReason, isNonWorkingDay, isPublicHoliday } from "@/lib/holidays";
import { cn } from "@/lib/utils";

const CALENDAR_START_MONTH = new Date(2020, 0, 1);
const CALENDAR_END_MONTH = new Date(2035, 11, 31);
const emptySubscribe = () => () => {};

interface DatePickerInputProps {
  id: string;
  label: string;
  helperText?: string;
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  disableNonWorkingDays?: boolean;
  calendarKey?: number;
  defaultMonth?: Date;
  onJumpToDate?: (date: Date) => void;
  error?: string;
}

export function DatePickerInput({
  id,
  label,
  helperText,
  value,
  onChange,
  disableNonWorkingDays = false,
  calendarKey = 0,
  defaultMonth,
  onJumpToDate,
  error,
}: DatePickerInputProps) {
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;
  const isClient = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const handleTodayClick = () => {
    const today = getLocalToday();
    if (disableNonWorkingDays && isNonWorkingDay(today)) {
      const reason = getNonWorkingDayReason(today);
      const aligned = alignToWorkingDay(today, "previous");
      onChange(aligned);
      onJumpToDate?.(aligned);
      toast.info(
        `Today is ${reason} — selected ${formatPickerDate(aligned)} as working LWD.`
      );
      return;
    }
    onChange(today);
    onJumpToDate?.(today);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-1.5">
          <span id={id} className="text-xs font-medium text-heading sm:text-sm">
            {label}
          </span>
          {helperText && (
            <span id={helperId} className="hidden text-[11px] text-muted-foreground sm:inline">
              · {helperText}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-xs tabular-nums",
              value
                ? "border-primary/30 bg-primary/10 font-semibold text-primary"
                : "border-border bg-muted/50 text-muted-foreground"
            )}
          >
            <CalendarIcon className="size-3" aria-hidden="true" />
            <span>{value ? formatPickerDate(value) : "Pick a date"}</span>
          </span>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleTodayClick}
            className="h-6 rounded-md px-2 text-xs font-medium text-primary hover:bg-primary/10 hover:text-primary"
          >
            Today
          </Button>

          {value && (
            <button
              type="button"
              onClick={() => onChange(undefined)}
              aria-label="Clear selected date"
              className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div
        aria-labelledby={id}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={cn(
          "rounded-xl border bg-background p-2.5 transition-colors",
          error ? "border-destructive" : "border-border"
        )}
      >
        {isClient ? (
          <>
            <Calendar
              key={calendarKey}
              mode="single"
              numberOfMonths={2}
              selected={value}
              defaultMonth={defaultMonth}
              captionLayout="dropdown"
              startMonth={CALENDAR_START_MONTH}
              endMonth={CALENDAR_END_MONTH}
              disabled={disableNonWorkingDays ? isNonWorkingDay : undefined}
              modifiers={{
                holiday: isPublicHoliday,
              }}
              modifiersClassNames={{
                holiday:
                  "[&>button]:underline [&>button]:decoration-warning [&>button]:decoration-dotted [&>button]:underline-offset-4",
              }}
              onSelect={(selectedDate, triggerDate) => {
                const picked = selectedDate ?? triggerDate;
                if (disableNonWorkingDays && isNonWorkingDay(picked)) {
                  return;
                }
                onChange(picked);
              }}
              className="w-full p-0 [--cell-size:--spacing(7)]"
              classNames={{
                root: "w-full",
                months:
                  "relative flex flex-col gap-3 sm:flex-row sm:justify-between",
                month: "flex w-full flex-col gap-1.5",
                week: "mt-0.5 flex w-full",
              }}
            />
            {disableNonWorkingDays && (
              <p className="mt-1.5 border-t border-border/60 pt-1.5 text-[11px] text-muted-foreground">
                Weekends (Sat/Sun) and public holidays are disabled for LWD.
              </p>
            )}
          </>
        ) : (
          <div
            aria-hidden="true"
            className="grid h-[238px] grid-cols-1 gap-3 sm:grid-cols-2"
          >
            <div className="rounded-lg bg-muted/40 animate-pulse" />
            <div className="hidden rounded-lg bg-muted/40 animate-pulse sm:block" />
          </div>
        )}
      </div>

      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
