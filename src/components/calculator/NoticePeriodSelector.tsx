"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NOTICE_PERIOD_PRESETS } from "@/types/calculator";
import { MAX_NOTICE_DAYS, MIN_NOTICE_DAYS } from "@/lib/date-calculator";
import { cn } from "@/lib/utils";

interface NoticePeriodSelectorProps {
  value: number | undefined;
  isCustom: boolean;
  customInputValue: string;
  onSelectPreset: (days: number) => void;
  onSelectCustom: () => void;
  onCustomInputChange: (rawValue: string) => void;
  error?: string;
}

export function NoticePeriodSelector({
  value,
  isCustom,
  customInputValue,
  onSelectPreset,
  onSelectCustom,
  onCustomInputChange,
  error,
}: NoticePeriodSelectorProps) {
  const customInputId = "custom-notice-period-input";
  const errorId = "notice-period-error";

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span
          id="notice-period-label"
          className="text-xs font-medium text-heading sm:text-sm"
        >
          Notice Period
        </span>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {value && !isCustom
            ? `${value} days`
            : isCustom
              ? `${MIN_NOTICE_DAYS}–${MAX_NOTICE_DAYS} days`
              : "Select duration"}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-labelledby="notice-period-label"
        className="grid grid-cols-3 gap-1.5 sm:grid-cols-5"
      >
        {NOTICE_PERIOD_PRESETS.map((preset) => {
          const isSelected = !isCustom && value === preset;
          return (
            <button
              key={preset}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectPreset(preset)}
              className={cn(
                "flex h-9 items-center justify-center rounded-xl border px-2 text-xs font-medium tabular-nums transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-[13px]",
                isSelected
                  ? "border-primary bg-primary/10 text-primary shadow-2xs dark:bg-primary/15"
                  : "border-border bg-background text-body hover:border-muted-foreground/40 hover:bg-muted/50 hover:text-heading"
              )}
            >
              {preset} Days
            </button>
          );
        })}

        <button
          type="button"
          role="radio"
          aria-checked={isCustom}
          onClick={onSelectCustom}
          className={cn(
            "col-span-2 flex h-9 items-center justify-center rounded-xl border px-2 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-span-1 sm:text-[13px]",
            isCustom
              ? "border-primary bg-primary/10 text-primary shadow-2xs dark:bg-primary/15"
              : "border-border bg-background text-body hover:border-muted-foreground/40 hover:bg-muted/50 hover:text-heading"
          )}
        >
          Custom
        </button>
      </div>

      {isCustom && (
        <div className="pt-0.5">
          <Label htmlFor={customInputId} className="sr-only">
            Custom notice period in days
          </Label>
          <div className="relative flex items-center">
            <Input
              id={customInputId}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder={`Enter days (${MIN_NOTICE_DAYS}–${MAX_NOTICE_DAYS}, e.g. 45)`}
              value={customInputValue}
              onChange={(event) => onCustomInputChange(event.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              className="h-9 rounded-xl border-border bg-background pr-14 text-sm font-medium text-heading tabular-nums focus-visible:border-primary"
            />
            <span className="pointer-events-none absolute right-3 text-xs font-medium text-muted-foreground">
              days
            </span>
          </div>
        </div>
      )}

      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
