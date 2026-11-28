export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6 sm:py-3 lg:px-8"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <h1
          id="hero-heading"
          className="text-xl font-semibold tracking-[-0.025em] text-heading sm:text-2xl"
        >
          Your next career move, calculated.
        </h1>

        <p className="text-xs text-muted-foreground sm:text-right sm:text-sm">
          Pick a date &amp; notice period — live breakdown updates instantly.
        </p>
      </div>
    </section>
  );
}
