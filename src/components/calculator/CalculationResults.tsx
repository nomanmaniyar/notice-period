"use client";

import * as React from "react";
import {
  AlertCircle,
  BriefcaseBusiness,
  CalendarClock,
  Check,
  Clock,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  formatCalculationSummaryText,
  getCalculationMethodLabel,
  getCountingConventionLabel,
} from "@/lib/date-calculator";
import { formatFullDate } from "@/lib/date-utils";
import { cn } from "@/lib/utils";
import type { CalculationResult } from "@/types/calculator";
import { CalculationTimeline } from "./CalculationTimeline";
import { ResultCard } from "./ResultCard";

interface CalculationResultsProps {
  result: CalculationResult;
}

export function CalculationResults({ result }: CalculationResultsProps) {
  const [copied, setCopied] = React.useState(false);

  const isFindingResignation = result.mode === "find-resignation-date";

  const daysRemainingDisplay = React.useMemo(() => {
    const diff = result.daysRemainingUntilLwd;
    if (diff > 0) {
      return {
        value: `${diff} ${diff === 1 ? "Day" : "Days"}`,
        subtitle: "Calendar days from today to LWD",
      };
    }
    if (diff === 0) {
      return {
        value: "Today",
        subtitle: "Expected LWD matches today's date",
      };
    }
    const elapsed = Math.abs(diff);
    return {
      value: `${elapsed} ${elapsed === 1 ? "Day" : "Days"} ago`,
      subtitle: "Expected LWD is in the past",
    };
  }, [result.daysRemainingUntilLwd]);

  const handleCopy = async () => {
    const summaryText = formatCalculationSummaryText(result);
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(summaryText);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = summaryText;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      toast.success("Calculation copied successfully!");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy to clipboard. Please copy manually.");
    }
  };

  return (
    <section
      id="calculation-results"
      aria-live="polite"
      aria-label="Calculation results"
      className="animate-fade-slide-up flex h-full flex-col justify-between gap-3"
    >
      {/* Primary Side-by-Side Dates Card */}
      <div className="rounded-[18px] border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            {result.noticePeriodDays}{" "}
            {getCalculationMethodLabel(result.calculationMethod)} ·{" "}
            {getCountingConventionLabel(result.countingConvention)}
          </span>

          <Button
            type="button"
            variant="outline"
            onClick={handleCopy}
            className="h-8 shrink-0 gap-1.5 rounded-xl border-border bg-background px-3 text-xs font-medium text-heading hover:bg-muted"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-success" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <span>Copy Results</span>
              </>
            )}
          </Button>
        </div>

        {/* Side-by-Side Resignation Submission Date & Expected Last Working Day */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Resignation Submission Date */}
          <div
            className={cn(
              "rounded-2xl border p-3.5 transition-colors",
              isFindingResignation
                ? "border-primary/35 bg-primary/[0.04] dark:bg-primary/[0.08]"
                : "border-border bg-muted/35"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold tracking-[0.11em] text-primary uppercase">
                Resignation Submission Date
              </span>
              <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                {isFindingResignation ? "Calculated" : "Selected"}
              </span>
            </div>

            <p className="mt-2 text-xl font-semibold tracking-tight text-heading tabular-nums sm:text-2xl">
              {formatFullDate(result.resignationDate)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-muted-foreground">
              {result.resignationDayOfWeek}
            </p>
          </div>

          {/* Expected Last Working Day */}
          <div
            className={cn(
              "rounded-2xl border p-3.5 transition-colors",
              !isFindingResignation
                ? "border-success/40 bg-success/[0.04] dark:bg-success/[0.08]"
                : "border-border bg-muted/35"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold tracking-[0.11em] text-success uppercase">
                Expected Last Working Day
              </span>
              <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                {isFindingResignation ? "Selected" : "Estimated"}
              </span>
            </div>

            <p className="mt-2 text-xl font-semibold tracking-tight text-heading tabular-nums sm:text-2xl">
              {formatFullDate(result.expectedLwd)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-muted-foreground">
              {result.expectedLwdDayOfWeek}
            </p>
          </div>
        </div>

        {result.rawExpectedLwd && result.lwdAdjustmentReason && (
          <p className="mt-2.5 text-xs font-medium text-warning tabular-nums">
            LWD moved from {formatFullDate(result.rawExpectedLwd)} (
            {result.lwdAdjustmentReason}) to nearest prior working weekday.
          </p>
        )}

        <div className="mt-3 flex items-start gap-2 rounded-xl border border-border/80 bg-muted/45 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
          <AlertCircle
            className="mt-0.5 size-3.5 shrink-0 text-warning"
            aria-hidden="true"
          />
          <p>
            This is a hypothetical calculated date, not confirmation of an actual
            resignation submission or HR-approved release date.
          </p>
        </div>
      </div>

      {/* Secondary Result Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <ResultCard
          title="Notice Period"
          value={`${result.noticePeriodDays} ${
            result.noticePeriodDays === 1 ? "Day" : "Days"
          }`}
          subtitle={`${getCalculationMethodLabel(result.calculationMethod)} · ${result.totalCalendarDaysDifference} cal days`}
          icon={Clock}
          accent="primary"
        />
        <ResultCard
          title="Days Remaining"
          value={daysRemainingDisplay.value}
          subtitle={daysRemainingDisplay.subtitle}
          icon={CalendarClock}
          accent={result.daysRemainingUntilLwd < 0 ? "warning" : "default"}
        />
        <ResultCard
          title="Working Days"
          value={`${result.totalWorkingDaysInSpan} ${
            result.totalWorkingDaysInSpan === 1 ? "Day" : "Days"
          }`}
          subtitle="Mon–Fri excluding public holidays"
          icon={BriefcaseBusiness}
          accent="success"
        />
      </div>

      {/* Visual Timeline */}
      <CalculationTimeline result={result} />
    </section>
  );
}
