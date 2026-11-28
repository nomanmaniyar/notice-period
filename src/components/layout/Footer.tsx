"use client";

import * as React from "react";
import { CalendarCheck2, X } from "lucide-react";

type InfoDialogKind = "privacy" | "disclaimer" | null;

export function Footer() {
  const [activeDialog, setActiveDialog] = React.useState<InfoDialogKind>(null);
  const dialogRef = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeDialog) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activeDialog]);

  return (
    <footer className="mt-auto border-t border-border/80 bg-card/50">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                <CalendarCheck2 className="size-3.5" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-heading">
                NoticePeriod
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Plan your next career move with clarity.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground"
          >
            <a
              href="#how-it-works"
              className="transition-colors hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              How It Works
            </a>
            <a
              href="#faq"
              className="transition-colors hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              FAQ
            </a>
            <button
              type="button"
              onClick={() => setActiveDialog("privacy")}
              className="transition-colors hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => setActiveDialog("disclaimer")}
              className="transition-colors hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Disclaimer
            </button>
          </nav>
        </div>

        <div className="border-t border-border/70 pt-6 text-xs text-muted-foreground">
          © 2026 NoticePeriod. All rights reserved.
        </div>
      </div>

      <dialog
        ref={dialogRef}
        onClose={() => setActiveDialog(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setActiveDialog(null);
          }
        }}
        aria-labelledby="footer-dialog-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border bg-card p-6 text-body shadow-xl backdrop:bg-black/50 backdrop:backdrop-blur-xs"
      >
        {activeDialog && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <h2
                id="footer-dialog-title"
                className="text-base font-semibold text-heading"
              >
                {activeDialog === "privacy" ? "Privacy Policy" : "Disclaimer"}
              </h2>
              <button
                type="button"
                onClick={() => setActiveDialog(null)}
                aria-label="Close dialog"
                className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            {activeDialog === "privacy" ? (
              <div className="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                <p>
                  NoticePeriod is a client-side calculator. All date
                  calculations run locally in your browser without transmitting
                  any dates, notice periods, or personal data to an external
                  server.
                </p>
                <p>
                  Recent calculation history is stored optionally in your
                  browser&apos;s{" "}
                  <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
                    localStorage
                  </code>{" "}
                  and can be deleted individually or cleared at any time.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                <p>
                  NoticePeriod provides hypothetical date calculations for
                  career planning and estimation only.
                </p>
                <p>
                  Calculated resignation submission dates and estimated Last
                  Working Days do not constitute HR approval or legal advice.
                  Final release dates depend on your employment contract,
                  company policy, leave adjustments, and official HR
                  confirmation.
                </p>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setActiveDialog(null)}
                className="inline-flex h-9 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </dialog>
    </footer>
  );
}
