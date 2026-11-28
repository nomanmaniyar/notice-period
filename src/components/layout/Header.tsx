import { CalendarCheck2 } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#"
          className="group inline-flex items-center gap-2 rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-7 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
            <CalendarCheck2 className="size-3.5" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-heading">
            NoticePeriod
          </span>
        </a>

        <nav aria-label="Primary navigation" className="flex items-center gap-1 sm:gap-2">
          <a
            href="#how-it-works"
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3 sm:text-sm"
          >
            How It Works
          </a>
          <a
            href="#faq"
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3 sm:text-sm"
          >
            FAQ
          </a>
          <div className="ml-1 border-l border-border/80 pl-1">
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </header>
  );
}
