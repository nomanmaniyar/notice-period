import { Calendar, CalendarCheck2, SlidersHorizontal } from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Choose Your Date",
    description:
      "Enter your expected Last Working Day or resignation submission date.",
    icon: Calendar,
  },
  {
    step: "02",
    title: "Select Notice Period",
    description:
      "Choose 30, 60, 90, 120 days or enter a custom duration.",
    icon: SlidersHorizontal,
  },
  {
    step: "03",
    title: "Get Your Results",
    description:
      "See your corresponding date, days remaining, and timeline update live on the spot.",
    icon: CalendarCheck2,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mb-8 text-center sm:mb-10">
        <span className="text-[11px] font-semibold tracking-[0.14em] text-primary uppercase">
          How It Works
        </span>
        <h2
          id="how-it-works-heading"
          className="mt-2 text-2xl font-semibold tracking-tight text-heading sm:text-[30px]"
        >
          Three steps to total date clarity
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.step}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
                  {item.step}
                </span>
              </div>

              <h3 className="mt-5 text-base font-semibold text-heading">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
