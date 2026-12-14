import type { Metadata } from "next";
import Link from "next/link";
import { LogisticsBackground } from "@/components/LogisticsBackground";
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
  if (savedScheme === "light" || savedScheme === "dark") {
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute("content", savedScheme);
  }
} catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="relative flex min-h-full flex-col">
        <LogisticsBackground />
        <a href="#main-content" className="skip-link visually-hidden">
          Skip to main content
        </a>

        <header
          className="border-b shadow-sm"
          style={{
            backgroundColor: "var(--header-bg)",
            borderColor: "var(--header-border)",
            color: "var(--header-text)",
          }}
        >
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <Link href="/" className="flex items-center gap-3 no-underline">
              <svg
                aria-hidden="true"
                viewBox="0 0 32 32"
                width="34"
                height="34"
                fill="none"
                className="shrink-0"
              >
                <rect
                  x="1"
                  y="1"
                  width="30"
                  height="30"
                  rx="8"
                  fill="#ffffff"
                />
                <path
                  d="M9 16.5L14 21.5L23 11.5"
                  stroke="#b91c1c"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div>
                <span className="block text-lg font-extrabold leading-tight tracking-tight text-white">
                  TrackDirect
                </span>
                <span
                  className="block text-xs font-medium"
                  style={{ color: "var(--header-muted)" }}
                >
                  Official Carrier Directory
                </span>
              </div>
            </Link>

            <nav aria-label="Primary" className="flex items-center gap-5">
              <Link
                href="/#directory-section"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-white no-underline hover:underline"
              >
                Browse Couriers
              </Link>
              <ThemeToggle />
            </nav>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>

        <footer
          className="border-t py-6"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="mx-auto grid w-full max-w-6xl gap-1 px-4 text-sm sm:px-6">
            <p style={{ color: "var(--text-secondary)" }}>
              <strong>TrackDirect</strong> links only to official carrier domains to protect you from lookalike tracking sites.
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Carriers marked <em>Direct tracking link supported</em> pre-fill your tracking number automatically; others open the official portal and copy your number to the clipboard.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
