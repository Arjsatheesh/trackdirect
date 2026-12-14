import { TrackingWorkbench } from "@/components/TrackingWorkbench";

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="grid gap-3.5">
        <p
          className="inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-bold tracking-wider uppercase"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            color: "var(--brand-accent)",
          }}
        >
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: "var(--brand-accent)" }}
          />
          Direct to the source — zero ads, zero third-party scraping
        </p>
        <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-[1.12]">
          Track any package on its official courier site.
        </h1>
        <p
          className="max-w-2xl text-base sm:text-lg"
          style={{ color: "var(--text-secondary)" }}
        >
          Paste a tracking number to auto-detect the carrier, or choose a shipping company to go straight to their verified tracking portal.
        </p>
      </section>

      <TrackingWorkbench showDirectory />
    </div>
  );
}
