"use client";

import { ArrowRight, History, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCalculationMethodLabel } from "@/lib/date-calculator";
import { formatPickerDate, parseLocalIsoDate } from "@/lib/date-utils";
import type { CalculationHistoryEntry } from "@/types/calculator";

interface CalculationHistoryProps {
  entries: CalculationHistoryEntry[];
  isLoaded: boolean;
  onLoadEntry: (entry: CalculationHistoryEntry) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

export function CalculationHistory({
  entries,
  isLoaded,
  onLoadEntry,
  onDeleteEntry,
  onClearAll,
}: CalculationHistoryProps) {
  if (!isLoaded || entries.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="calculation-history-heading"
      className="rounded-[18px] border border-border bg-card p-5 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="size-4 text-muted-foreground" aria-hidden="true" />
          <h3
            id="calculation-history-heading"
            className="text-sm font-semibold text-heading"
          >
            Recent Calculations
          </h3>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClearAll}
          className="h-8 gap-1.5 rounded-lg px-2.5 text-xs text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          <span>Clear all</span>
        </Button>
      </div>

      <ul className="mt-4 divide-y divide-border/80">
        {entries.map((entry) => {
          const resignationDate = parseLocalIsoDate(entry.resignationDateIso);
          const expectedLwd = parseLocalIsoDate(entry.expectedLwdIso);
          const formattedResignation = resignationDate
            ? formatPickerDate(resignationDate)
            : entry.resignationDateIso;
          const formattedLwd = expectedLwd
            ? formatPickerDate(expectedLwd)
            : entry.expectedLwdIso;

          return (
            <li
              key={entry.id}
              className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <button
                type="button"
                onClick={() => onLoadEntry(entry)}
                className="group flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-heading tabular-nums">
                  <span>{formattedResignation}</span>
                  <ArrowRight
                    className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                  <span>{formattedLwd}</span>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                  <span className="rounded-md border border-border bg-background px-2 py-0.5 font-medium text-body">
                    {entry.noticePeriodDays}d{" "}
                    {getCalculationMethodLabel(entry.calculationMethod) ===
                    "Calendar Days"
                      ? "Cal"
                      : "Work"}
                  </span>
                  <span className="hidden sm:inline">
                    {entry.mode === "find-resignation-date"
                      ? "From LWD"
                      : "From Submission"}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onDeleteEntry(entry.id)}
                aria-label="Delete calculation entry"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 border-t border-border/70 pt-3 text-xs text-muted-foreground">
        Calculation history stays locally in your browser via{" "}
        <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">
          localStorage
        </code>
        . No employment details are ever sent to a server.
      </p>
    </section>
  );
}
