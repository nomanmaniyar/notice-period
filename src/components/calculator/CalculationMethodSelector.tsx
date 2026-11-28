"use client";

import { Info } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { CalculationMethod, CountingConvention } from "@/types/calculator";
import { cn } from "@/lib/utils";

interface CalculationMethodSelectorProps {
  method: CalculationMethod;
  onMethodChange: (method: CalculationMethod) => void;
  convention: CountingConvention;
  onConventionChange: (convention: CountingConvention) => void;
}

const METHODS: Array<{
  value: CalculationMethod;
  label: string;
  subtitle: string;
}> = [
  {
    value: "calendar",
    label: "Calendar",
    subtitle: "All 7 days",
  },
  {
    value: "working",
    label: "Working",
    subtitle: "Mon–Fri",
  },
];

const CONVENTIONS: Array<{
  value: CountingConvention;
  label: string;
  subtitle: string;
}> = [
  {
    value: "exclude-submission",
    label: "Exclude date",
    subtitle: "Default HR",
  },
  {
    value: "include-submission",
    label: "Include Day 1",
    subtitle: "-1 day offset",
  },
];

export function CalculationMethodSelector({
  method,
  onMethodChange,
  convention,
  onConventionChange,
}: CalculationMethodSelectorProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {/* Calculation Method */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1">
          <span
            id="calculation-method-label"
            className="text-xs font-medium text-heading sm:text-[13px]"
          >
            Calculation Method
          </span>
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  aria-label="Explain calculation method difference"
                  className="inline-flex size-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              }
            >
              <Info className="size-3.5" aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent className="max-w-64 rounded-xl px-3 py-2 text-xs leading-relaxed">
              Calendar Days count all 7 days of the week. Working Days count
              Monday through Friday and skip weekends (public holidays are not
              excluded).
            </TooltipContent>
          </Tooltip>
        </div>

        <div
          role="radiogroup"
          aria-labelledby="calculation-method-label"
          className="grid grid-cols-2 gap-1.5"
        >
          {METHODS.map((item) => {
            const isSelected = method === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onMethodChange(item.value)}
                className={cn(
                  "flex flex-col items-start rounded-xl border px-2.5 py-1.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "border-primary bg-primary/10 text-heading dark:bg-primary/15"
                    : "border-border bg-background text-body hover:border-muted-foreground/40 hover:bg-muted/50"
                )}
              >
                <span
                  className={cn(
                    "text-xs font-medium",
                    isSelected ? "text-primary" : "text-heading"
                  )}
                >
                  {item.label}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {item.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Resignation Date Counting Convention */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1">
          <span
            id="counting-convention-label"
            className="text-xs font-medium text-heading sm:text-[13px]"
          >
            Resignation date counting
          </span>
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  aria-label="Explain resignation date counting convention"
                  className="inline-flex size-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              }
            >
              <Info className="size-3.5" aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent className="max-w-64 rounded-xl px-3 py-2 text-xs leading-relaxed">
              Exclude submission date subtracts or adds the full notice period
              from the selected date. Include submission date counts the
              submission day itself as Day 1, adjusting by one fewer day.
            </TooltipContent>
          </Tooltip>
        </div>

        <div
          role="radiogroup"
          aria-labelledby="counting-convention-label"
          className="grid grid-cols-2 gap-1.5"
        >
          {CONVENTIONS.map((item) => {
            const isSelected = convention === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onConventionChange(item.value)}
                className={cn(
                  "flex flex-col items-start rounded-xl border px-2.5 py-1.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "border-primary bg-primary/10 text-heading dark:bg-primary/15"
                    : "border-border bg-background text-body hover:border-muted-foreground/40 hover:bg-muted/50"
                )}
              >
                <span
                  className={cn(
                    "text-xs font-medium",
                    isSelected ? "text-primary" : "text-heading"
                  )}
                >
                  {item.label}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {item.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
