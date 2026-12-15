import Link from "next/link";
import { KineticText } from "@/components/KineticText";
import { TrackingWorkbench } from "@/components/TrackingWorkbench";

export default function HomePage() {
  return (
    <div className="pt-10 sm:pt-16">
      <section className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-extrabold tracking-[-0.04em] leading-[1.02] sm:text-6xl lg:text-[4.25rem]">
            Every parcel.
            <br />
            <span className="hero-highlight-word">Straight to official.</span>
          </h1>
          <p
            className="mt-5 max-w-md text-sm leading-relaxed sm:text-base"
            style={{ color: "var(--text-secondary)" }}
          >
            Enter a tracking number to auto-detect your carrier, or choose a shipping company to jump straight to their official tracking site. Zero ads, zero guesswork.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="#tracker-panel"
              className="hover-roll-trigger inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold no-underline transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--brand-accent)",
                color: "var(--brand-accent-text)",
              }}
            >
              <KineticText>Start tracking</KineticText>
              <span aria-hidden="true" className="hover-arrow">
                ↗
              </span>
            </Link>
            <Link
              href="#directory-section"
              className="hover-roll-trigger inline-flex min-h-11 items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold no-underline transition-colors"
              style={{
                borderColor: "var(--border-control)",
                color: "var(--text-primary)",
              }}
            >
              <KineticText>Browse 28 couriers</KineticText>
              <span aria-hidden="true" className="hover-arrow">
                ↗
              </span>
            </Link>
          </div>
        </div>
      </section>

      <TrackingWorkbench showDirectory showShowcase />
    </div>
  );
}
