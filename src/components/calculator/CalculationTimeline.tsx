import { CalendarCheck, Flag } from "lucide-react";
import { getCalculationMethodLabel } from "@/lib/date-calculator";
import { formatFullDate } from "@/lib/date-utils";
import type { CalculationResult } from "@/types/calculator";

interface CalculationTimelineProps {
  result: CalculationResult;
}

export function CalculationTimeline({ result }: CalculationTimelineProps) {
  const isFindingResignation = result.mode === "find-resignation-date";
  const startLabel = isFindingResignation
    ? "Calculated Submission Date"
    : "Resignation Submission Date";
  const endLabel = isFindingResignation
    ? "Expected Last Working Day"
    : "Estimated Last Working Day";

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-2xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Notice Period Timeline
        </h3>
        <span className="text-xs text-muted-foreground tabular-nums">
          Span: {result.totalCalendarDaysDifference} calendar{" "}
          {result.totalCalendarDaysDifference === 1 ? "day" : "days"}
        </span>
      </div>

      {/* Responsive Timeline: vertical on mobile, horizontal on md+ */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between md:gap-3">
        {/* Start Node: Submission Date */}
        <div className="flex items-start gap-3 md:max-w-[200px] md:flex-col md:items-start md:gap-1.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-primary/10 text-primary">
            <Flag className="size-3.5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-wider text-primary uppercase">
              {startLabel}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-heading tabular-nums">
              {formatFullDate(result.resignationDate)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {result.resignationDayOfWeek}
            </p>
          </div>
        </div>

        {/* Connector */}
        <div className="my-1.5 ml-4 flex items-center gap-2 border-l-2 border-dashed border-border py-2.5 pl-6 md:my-0 md:ml-0 md:flex-1 md:flex-col md:justify-center md:border-l-0 md:py-0 md:pl-0">
          <div className="hidden w-full items-center md:flex">
            <div className="h-px flex-1 bg-gradient-to-r from-primary/60 to-border" />
            <span className="mx-2 shrink-0 rounded-full border border-border bg-muted/70 px-3 py-0.5 text-[11px] font-medium text-heading tabular-nums">
              {result.noticePeriodDays}{" "}
              {getCalculationMethodLabel(result.calculationMethod)}
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-border to-success/60" />
          </div>

          <div className="inline-flex rounded-full border border-border bg-muted/70 px-2.5 py-0.5 text-[11px] font-medium text-heading tabular-nums md:hidden">
            {result.noticePeriodDays}{" "}
            {getCalculationMethodLabel(result.calculationMethod)}
          </div>
        </div>

        {/* End Node: Expected LWD */}
        <div className="flex items-start gap-3 md:max-w-[200px] md:flex-col md:items-end md:gap-1.5 md:text-right">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-success bg-success/10 text-success">
            <CalendarCheck className="size-3.5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-wider text-success uppercase">
              {endLabel}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-heading tabular-nums">
              {formatFullDate(result.expectedLwd)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {result.expectedLwdDayOfWeek}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
