import type { Metadata } from "next";
import Link from "next/link";
import { KineticText } from "@/components/KineticText";
import { ThemeToggle } from "@/components/ThemeToggle";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TrackDirect | Official Courier Tracking Directory",
    template: "%s | TrackDirect",
  },
  description:
    "Select your shipping company or enter a tracking number to jump straight to the official carrier tracking website.",
};

const THEME_INIT_SCRIPT = `
try {
  var savedScheme = localStorage.getItem("color-scheme");
  if (savedScheme === "dark") {
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute("content", "dark");
  }
} catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <meta name="color-scheme" content="light" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a href="#main-content" className="skip-link visually-hidden">
          Skip to main content
        </a>

        <header
          className="sticky top-0 z-40 border-b backdrop-blur-md"
          style={{
            backgroundColor: "color-mix(in srgb, var(--bg-canvas) 88%, transparent)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <Link
              href="/"
              className="hover-roll-trigger inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-black tracking-tight text-neutral-950 no-underline transition-transform hover:scale-[1.02]"
              style={{ backgroundColor: "var(--lime)" }}
            >
              <KineticText>trackdirect</KineticText>
              <span
                aria-hidden="true"
                className="hover-arrow grid h-4 w-4 place-items-center rounded-full bg-neutral-950 text-[10px] font-bold text-[#d2ff26]"
              >
                ↗
              </span>
            </Link>

            <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-5">
              <div className="hidden items-center gap-5 sm:flex">
                <Link
                  href="/#tracker-panel"
                  className="hover-roll-trigger text-xs font-medium no-underline"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <KineticText>Tracker</KineticText>
                </Link>
                <Link
                  href="/#directory-section"
                  className="hover-roll-trigger text-xs font-medium no-underline"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <KineticText>Couriers</KineticText>
                </Link>
                <Link
                  href="/#how-it-works"
                  className="hover-roll-trigger text-xs font-medium no-underline"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <KineticText>How it works</KineticText>
                </Link>
                <Link
                  href="/#faq-section"
                  className="hover-roll-trigger text-xs font-medium no-underline"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <KineticText>FAQ</KineticText>
                </Link>
              </div>

              <ThemeToggle />

              <Link
                href="/#tracker-panel"
                className="hover-roll-trigger inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold no-underline transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: "var(--brand-accent)",
                  color: "var(--brand-accent-text)",
                }}
              >
                <KineticText>Track now</KineticText>
                <span aria-hidden="true" className="hover-arrow">
                  ↗
                </span>
              </Link>
            </nav>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>

        <footer
          className="border-t py-10"
          style={{
            backgroundColor: "#0d0e0c",
            borderColor: "#27272a",
            color: "#e4e4e7",
          }}
        >
          <div className="mx-auto flex w-full max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
            <div className="space-y-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black tracking-tight text-neutral-950"
                style={{ backgroundColor: "var(--lime)" }}
              >
                trackdirect ↗
              </span>
              <p className="max-w-md text-xs text-zinc-400">
                Single directory for official courier tracking. Zero ads, zero third-party scraping, verified official carrier portals only.
              </p>
            </div>
            <p className="text-xs text-zinc-500">
              28 official carriers · Global, North America, Europe, India &amp; Asia-Pacific
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
