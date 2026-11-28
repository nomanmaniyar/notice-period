"use client";

import type { CalculationMode as CalculationModeType } from "@/types/calculator";
import { cn } from "@/lib/utils";

interface CalculationModeProps {
  value: CalculationModeType;
  onChange: (mode: CalculationModeType) => void;
}

const MODES: Array<{ value: CalculationModeType; label: string }> = [
  { value: "find-resignation-date", label: "Find Resignation Date" },
  { value: "find-lwd", label: "Find Last Working Day" },
];

export function CalculationMode({ value, onChange }: CalculationModeProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Calculation Mode"
      className="grid flex-1 grid-cols-2 gap-1 rounded-xl border border-border bg-muted/70 p-0.5"
    >
      {MODES.map((mode) => {
        const isSelected = value === mode.value;
        return (
          <button
            key={mode.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(mode.value)}
            className={cn(
              "flex h-8 items-center justify-center rounded-lg px-2.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-[13px]",
              isSelected
                ? "bg-card text-heading shadow-xs ring-1 ring-border/70"
                : "text-muted-foreground hover:text-heading"
            )}
          >
            {mode.label}
          </button>
        );
      })}
    </div>
  );
}
