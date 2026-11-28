import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResultCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  accent?: "default" | "success" | "warning" | "primary";
}

export function ResultCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = "default",
}: ResultCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-2xs transition-colors">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{title}</span>
        <span
          className={cn(
            "flex size-7 items-center justify-center rounded-lg border",
            accent === "primary" && "border-primary/20 bg-primary/10 text-primary",
            accent === "success" && "border-success/20 bg-success/10 text-success",
            accent === "warning" && "border-warning/20 bg-warning/10 text-warning",
            accent === "default" && "border-border bg-muted/60 text-muted-foreground"
          )}
        >
          <Icon className="size-3.5" aria-hidden="true" />
        </span>
      </div>

      <p className="mt-2 text-base font-semibold tracking-tight text-heading tabular-nums sm:text-[17px]">
        {value}
      </p>

      {subtitle && (
        <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground tabular-nums">
          {subtitle}
        </p>
      )}
    </div>
  );
}
