"use client";

import Link from "next/link";
import { KineticText } from "@/components/KineticText";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  COURIER_BY_ID,
  COURIER_REGIONS,
  COURIERS,
  buildOfficialTrackingUrl,
  detectCouriers,
  normalizeTrackingNumber,
  type Courier,
  type CourierRegion,
} from "@/lib/couriers";

interface RecentLookup {
  courierId: string;
  code: string;
  savedAt: number;
}

interface TrackingWorkbenchProps {
  initialCourierId?: string;
  showDirectory?: boolean;
  showShowcase?: boolean;
}

const RECENT_STORAGE_KEY = "trackdirect_recent_v1";
const RECENT_CHANGE_EVENT = "trackdirect-recent-change";
const MAX_RECENT = 6;
const TRACKING_CODE_REGEX = /^[A-Z0-9]{5,40}$/;
const EMPTY_RECENT: RecentLookup[] = [];

const QUICK_SAMPLES = [
  { label: "UPS", code: "1Z999AA10123456784" },
  { label: "India Post", code: "EM123456789IN" },
  { label: "USPS", code: "9400111899223344556677" },
  { label: "Royal Mail", code: "AB123456789GB" },
] as const;

const FAQ_ITEMS = [
  {
    q: "How does automatic carrier detection work?",
    a: "TrackDirect matches your tracking number against known carrier prefixes and formats—such as UPS 1Z codes, UPU S10 international codes ending in GB/IN/US/DE/AU, FedEx 12–20 digit formats, and SF/Cainiao prefixes—then pre-selects the matching courier.",
  },
  {
    q: "Why do a few carriers copy the tracking number instead of pre-filling it?",
    a: "Portals like India Post, Blue Dart, and DTDC require an interactive CAPTCHA or POST form on their site. TrackDirect copies your tracking number to the clipboard and opens their official portal so you can paste and submit safely.",
  },
  {
    q: "Does TrackDirect store or track my shipments on a server?",
    a: "No. Everything runs in your browser. Recent lookups are stored only in your browser's localStorage and can be cleared with one click.",
  },
] as const;

let cachedRecentRaw: string | null | undefined;
let cachedRecentParsed: RecentLookup[] = EMPTY_RECENT;

function getRecentSnapshot(): RecentLookup[] {
  if (typeof window === "undefined") return EMPTY_RECENT;
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    if (raw === cachedRecentRaw) return cachedRecentParsed;
    cachedRecentRaw = raw;
    if (!raw) {
      cachedRecentParsed = EMPTY_RECENT;
      return cachedRecentParsed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedRecentParsed = EMPTY_RECENT;
      return cachedRecentParsed;
    }
    cachedRecentParsed = parsed.filter(
      (item): item is RecentLookup =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as RecentLookup).courierId === "string" &&
        typeof (item as RecentLookup).code === "string" &&
        COURIER_BY_ID.has((item as RecentLookup).courierId)
    );
    return cachedRecentParsed;
  } catch {
    return EMPTY_RECENT;
  }
}

function getRecentServerSnapshot(): RecentLookup[] {
  return EMPTY_RECENT;
}

function subscribeRecent(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === RECENT_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(RECENT_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(RECENT_CHANGE_EVENT, callback);
  };
}

function writeRecentLookups(next: RecentLookup[]): void {
  try {
    if (next.length === 0) {
      localStorage.removeItem(RECENT_STORAGE_KEY);
    } else {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
    }
    window.dispatchEvent(new Event(RECENT_CHANGE_EVENT));
  } catch {
    // Ignore storage errors in private browsing / quota limits.
  }
}

export function TrackingWorkbench({
  initialCourierId = "",
  showDirectory = true,
  showShowcase = true,
}: TrackingWorkbenchProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const trackingInputRef = useRef<HTMLInputElement>(null);
  const courierSelectRef = useRef<HTMLSelectElement>(null);
  const announcerRef = useRef<HTMLDivElement>(null);
  const announceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const headingId = useId();
  const trackingId = useId();
  const trackingHintId = useId();
  const trackingErrorId = useId();
  const courierIdField = useId();
  const courierHintId = useId();
  const courierErrorId = useId();
  const searchId = useId();

  const [trackingValue, setTrackingValue] = useState("");
  const [selectedCourierId, setSelectedCourierId] = useState(initialCourierId);
  const [manualOverride, setManualOverride] = useState(Boolean(initialCourierId));
  const [trackingError, setTrackingError] = useState(
    "Tracking numbers must be 5 to 40 letters or digits."
  );
  const [feedback, setFeedback] = useState<{
    message: string;
    fallbackUrl?: string;
    fallbackName?: string;
  } | null>(null);

  const recentLookups = useSyncExternalStore(
    subscribeRecent,
    getRecentSnapshot,
    getRecentServerSnapshot
  );

  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearch = useDeferredValue(searchQuery);
  const [selectedRegion, setSelectedRegion] = useState<"all" | CourierRegion>("all");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const cleanedTracking = normalizeTrackingNumber(trackingValue);
  const matches = detectCouriers(cleanedTracking);

  const syncControlAria = useCallback(
    (el: HTMLInputElement | HTMLSelectElement | null, announce = false) => {
      if (!el) return;
      const supportsUserInvalid =
        typeof CSS !== "undefined" && CSS.supports("selector(:user-invalid)");
      const invalid = supportsUserInvalid
        ? el.matches(":user-invalid")
        : el.classList.contains("user-invalid-fallback");

      const errorId = el.dataset.error;
      const existingDescribedBy = (el.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);

      if (invalid) {
        el.setAttribute("aria-invalid", "true");
        if (errorId) existingDescribedBy.push(errorId);
        if (existingDescribedBy.length) {
          el.setAttribute("aria-describedby", existingDescribedBy.join(" "));
        }
        if (announce && errorId && announcerRef.current) {
          const errorEl = document.getElementById(errorId);
          if (errorEl) {
            if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
            announcerRef.current.textContent = "";
            const msg = errorEl.textContent?.trim() || "";
            announceTimerRef.current = setTimeout(() => {
              if (announcerRef.current) announcerRef.current.textContent = msg;
            }, 450);
          }
        }
      } else {
        el.setAttribute("aria-invalid", "false");
        if (existingDescribedBy.length) {
          el.setAttribute("aria-describedby", existingDescribedBy.join(" "));
        } else {
          el.removeAttribute("aria-describedby");
        }
      }
    },
    []
  );

  useEffect(() => {
    syncControlAria(trackingInputRef.current);
    syncControlAria(courierSelectRef.current);
    return () => {
      if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    };
  }, [syncControlAria]);

  const persistRecent = useCallback((courierId: string, code: string) => {
    if (!code) return;
    const prev = getRecentSnapshot();
    const next = [
      { courierId, code, savedAt: Date.now() },
      ...prev.filter((item) => !(item.courierId === courierId && item.code === code)),
    ].slice(0, MAX_RECENT);
    writeRecentLookups(next);
  }, []);

  const launchCourier = useCallback(
    async (courier: Courier, rawCode: string) => {
      const cleaned = normalizeTrackingNumber(rawCode);
      const targetUrl = buildOfficialTrackingUrl(courier, cleaned);

      if (cleaned && !courier.supportsDeepLink) {
        let copied = false;
        if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
          try {
            await navigator.clipboard.writeText(cleaned);
            copied = true;
          } catch {
            copied = false;
          }
        }
        setFeedback({
          message: copied
            ? `Opened ${courier.name} (${courier.officialDomain}) and copied ${cleaned} to your clipboard so you can paste it into their tracking box.`
            : `Opened ${courier.name} (${courier.officialDomain}). Paste or enter ${cleaned} on their official portal.`,
        });
      } else if (cleaned) {
        setFeedback({
          message: `Opening ${courier.name} (${courier.officialDomain}) for ${cleaned}...`,
        });
      } else {
        setFeedback({
          message: `Opening ${courier.name} official tracking portal (${courier.officialDomain})...`,
        });
      }

      if (cleaned) {
        persistRecent(courier.id, cleaned);
      }

      const opened = window.open(targetUrl, "_blank", "noopener,noreferrer");
      if (!opened) {
        setFeedback({
          message: `Popup blocked by your browser. Open ${courier.name} directly:`,
          fallbackUrl: targetUrl,
          fallbackName: courier.officialDomain,
        });
      }
    },
    [persistRecent]
  );

  const handleTrackingChange = (value: string) => {
    setTrackingValue(value);
    setFeedback(null);

    if (trackingInputRef.current) {
      trackingInputRef.current.setCustomValidity("");
      syncControlAria(trackingInputRef.current);
    }

    if (!manualOverride) {
      const nextCleaned = normalizeTrackingNumber(value);
      const nextMatches = detectCouriers(nextCleaned);
      if (
        nextMatches.length > 0 &&
        (nextMatches[0].confidence === "high" || nextMatches.length === 1)
      ) {
        setSelectedCourierId(nextMatches[0].courier.id);
        if (courierSelectRef.current) {
          courierSelectRef.current.setCustomValidity("");
          syncControlAria(courierSelectRef.current);
        }
      } else if (!nextCleaned) {
        setSelectedCourierId(initialCourierId);
      }
    }
  };

  const applySampleCode = (code: string) => {
    setManualOverride(false);
    setTrackingValue(code);
    setFeedback(null);
    const nextMatches = detectCouriers(normalizeTrackingNumber(code));
    if (nextMatches.length > 0) {
      setSelectedCourierId(nextMatches[0].courier.id);
    }
    trackingInputRef.current?.focus();
    trackingInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleCourierChange = (value: string) => {
    setSelectedCourierId(value);
    setManualOverride(Boolean(value));
    setFeedback(null);
    if (courierSelectRef.current) {
      courierSelectRef.current.setCustomValidity("");
      syncControlAria(courierSelectRef.current, true);
    }
  };

  const handleClearForm = () => {
    setTrackingValue("");
    setSelectedCourierId(initialCourierId);
    setManualOverride(Boolean(initialCourierId));
    setFeedback(null);
    if (trackingInputRef.current) {
      trackingInputRef.current.setCustomValidity("");
      trackingInputRef.current.classList.remove(
        "user-invalid-fallback",
        "user-valid-fallback"
      );
      syncControlAria(trackingInputRef.current);
    }
    if (courierSelectRef.current) {
      courierSelectRef.current.setCustomValidity("");
      courierSelectRef.current.classList.remove(
        "user-invalid-fallback",
        "user-valid-fallback"
      );
      syncControlAria(courierSelectRef.current);
    }
    trackingInputRef.current?.focus();
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trackingEl = trackingInputRef.current;
    const courierEl = courierSelectRef.current;
    if (!trackingEl || !courierEl) return;

    if (trackingValue.trim() && !TRACKING_CODE_REGEX.test(cleanedTracking)) {
      const msg = "Tracking numbers must be 5 to 40 letters or digits.";
      setTrackingError(msg);
      trackingEl.setCustomValidity(msg);
    } else {
      trackingEl.setCustomValidity("");
    }

    if (!selectedCourierId) {
      courierEl.setCustomValidity("Please select a shipping company.");
    } else {
      courierEl.setCustomValidity("");
    }

    const supportsUserInvalid =
      typeof CSS !== "undefined" && CSS.supports("selector(:user-invalid)");

    if (!event.currentTarget.checkValidity()) {
      if (!supportsUserInvalid) {
        [trackingEl, courierEl].forEach((el) => {
          el.classList.toggle("user-invalid-fallback", !el.validity.valid);
          el.classList.toggle("user-valid-fallback", el.validity.valid);
        });
      }
      syncControlAria(trackingEl);
      syncControlAria(courierEl);
      const firstInvalid = event.currentTarget.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      return;
    }

    const courier = COURIER_BY_ID.get(selectedCourierId);
    if (courier) {
      void launchCourier(courier, cleanedTracking);
    }
  };

  const normalizedSearch = deferredSearch.trim().toLowerCase();
  const filteredCouriers = COURIERS.filter((courier) => {
    if (selectedRegion !== "all" && courier.region !== selectedRegion) return false;
    if (!normalizedSearch) return true;
    const searchable = [
      courier.name,
      courier.officialDomain,
      courier.region,
      courier.shortCode,
      ...courier.countries,
    ]
      .join(" ")
      .toLowerCase();
    return searchable.includes(normalizedSearch);
  });

  return (
    <>
      <div ref={announcerRef} aria-live="polite" className="visually-hidden" />

      {showShowcase ? (
        <section
          aria-label="Key capabilities"
          className="mx-auto mt-10 grid w-full max-w-6xl grid-cols-1 gap-4 px-4 sm:px-6 md:grid-cols-3"
        >
          {/* Card 1: Interactive sample auto-detect card */}
          <div
            className="flex flex-col justify-between gap-5 rounded-3xl border p-6"
            style={{
              backgroundColor: "var(--bg-subtle)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Instant recognition
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight leading-tight">
                Auto-detects your carrier.
              </h2>
              <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                Try a sample tracking code to test pattern detection right away:
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => applySampleCode(sample.code)}
                  className="min-h-8 cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors hover:opacity-85"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-primary)",
                  }}
                >
                  {sample.label} ↗
                </button>
              ))}
            </div>
          </div>

          {/* Card 2: Signature Electric Lime bento card */}
          <div
            className="flex flex-col justify-between gap-6 rounded-3xl p-6 text-neutral-950"
            style={{ backgroundColor: "var(--lime)" }}
          >
            <h2 className="text-2xl font-extrabold tracking-tight leading-[1.08] sm:text-[1.65rem]">
              UPS. FedEx.
              <br />
              DHL. India Post.
            </h2>
            <p className="text-xs font-medium leading-relaxed text-neutral-900">
              28 verified global &amp; regional shipping portals mapped directly to their official domains.
            </p>
          </div>

          {/* Card 3: High-contrast Dark Obsidian bento card */}
          <div
            className="flex flex-col justify-between gap-5 rounded-3xl p-6 text-white"
            style={{ backgroundColor: "#0d0e0c" }}
          >
            <div className="flex items-center justify-between">
              <span
                className="rounded-full px-3 py-1 text-[11px] font-bold text-neutral-950"
                style={{ backgroundColor: "var(--lime)" }}
              >
                Zero middlemen
              </span>
              <span
                aria-hidden="true"
                className="grid h-10 w-10 place-items-center rounded-full border-4 border-white text-sm font-black text-[#d2ff26]"
              >
                ↗
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight leading-tight text-white">
                Direct to source.
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                No ad-heavy aggregator pages or lookalike links. Always opens the official carrier domain.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {/* Main Interactive Tracker Card */}
      <section
        id="tracker-panel"
        className="mx-auto mt-8 w-full max-w-6xl px-4 sm:px-6"
      >
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          aria-labelledby={headingId}
          noValidate
          className="grid gap-5 rounded-3xl border p-5 sm:p-8"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id={headingId} className="text-xl font-extrabold tracking-tight">
              Track your shipment
            </h2>
            <span
              className="rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: "var(--bg-subtle)",
                color: "var(--text-secondary)",
              }}
            >
              28 official portals ready
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={trackingId} className="text-sm font-semibold">
                Tracking number
              </label>
              <span
                id={trackingHintId}
                className="text-xs leading-relaxed"
                style={{ color: "var(--text-muted)" }}
              >
                Optional if you just want to open the official portal. Spaces and hyphens are cleaned automatically.
              </span>
              <input
                ref={trackingInputRef}
                id={trackingId}
                name="trackingNumber"
                type="text"
                value={trackingValue}
                onChange={(e) => handleTrackingChange(e.target.value)}
                onBlur={() => syncControlAria(trackingInputRef.current, true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.nativeEvent.isComposing) {
                    e.preventDefault();
                  }
                }}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="characters"
                spellCheck={false}
                enterKeyHint="go"
                aria-describedby={trackingHintId}
                data-error={trackingErrorId}
                placeholder="e.g. 1Z999AA10123456784 or EM123456789IN"
                className="control-input w-full rounded-2xl px-4 py-2.5"
              />
              <div id={trackingErrorId} className="error-msg">
                <span role="img" aria-label="Error">
                  !
                </span>{" "}
                {trackingError}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor={courierIdField} className="text-sm font-semibold">
                Shipping company
              </label>
              <span
                id={courierHintId}
                className="text-xs leading-relaxed"
                style={{ color: "var(--text-muted)" }}
              >
                Auto-selected when your tracking format matches a carrier.
              </span>
              <select
                ref={courierSelectRef}
                id={courierIdField}
                name="courierId"
                required
                value={selectedCourierId}
                onChange={(e) => handleCourierChange(e.target.value)}
                onBlur={() => syncControlAria(courierSelectRef.current, true)}
                aria-describedby={courierHintId}
                data-error={courierErrorId}
                className="control-input w-full rounded-2xl px-4 py-2.5"
              >
                <option value="">Select a courier...</option>
                {COURIER_REGIONS.map((region) => (
                  <optgroup key={region} label={region}>
                    {COURIERS.filter((c) => c.region === region).map((courier) => (
                      <option key={courier.id} value={courier.id}>
                        {courier.name} ({courier.officialDomain})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <div id={courierErrorId} className="error-msg">
                <span role="img" aria-label="Error">
                  !
                </span>{" "}
                Please select a shipping company.
              </div>
            </div>
          </div>

          {matches.length > 0 ? (
            <div
              className="flex flex-wrap items-center gap-2.5 rounded-2xl border px-4 py-3"
              style={{
                backgroundColor: "var(--brand-tint)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <span
                className="text-xs font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                Detected match:
              </span>
              <div className="flex flex-wrap gap-2">
                {matches.map((match) => {
                  const isSelected = selectedCourierId === match.courier.id;
                  return (
                    <button
                      key={match.courier.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setManualOverride(true);
                        setSelectedCourierId(match.courier.id);
                        if (courierSelectRef.current) {
                          courierSelectRef.current.setCustomValidity("");
                          syncControlAria(courierSelectRef.current);
                        }
                      }}
                      className="min-h-9 cursor-pointer rounded-full border px-3.5 py-1 text-xs font-bold transition-colors"
                      style={{
                        borderColor: isSelected ? "#0a0a0a" : "var(--border-control)",
                        backgroundColor: isSelected ? "var(--lime)" : "var(--bg-surface)",
                        color: isSelected ? "#0a0a0a" : "var(--text-primary)",
                      }}
                    >
                      {match.courier.name} ({match.note})
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="hover-roll-trigger inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--brand-accent)",
                color: "var(--brand-accent-text)",
              }}
            >
              <KineticText>Go to Official Tracking Site</KineticText>
              <span aria-hidden="true" className="hover-arrow">
                ↗
              </span>
            </button>

            <button
              type="button"
              onClick={handleClearForm}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full border px-5 py-2.5 text-sm font-semibold"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-control)",
                color: "var(--text-primary)",
              }}
            >
              Clear
            </button>
          </div>

          {feedback ? (
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl border px-4 py-3 text-sm"
              style={{
                backgroundColor: "var(--status-info-bg)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            >
              <span>{feedback.message}</span>
              {feedback.fallbackUrl ? (
                <>
                  {" "}
                  <a
                    href={feedback.fallbackUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold underline"
                  >
                    Open {feedback.fallbackName} ↗
                  </a>
                </>
              ) : null}
            </div>
          ) : null}
        </form>

        {recentLookups.length > 0 ? (
          <div id="recent-section" className="mt-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold tracking-tight">
                  Recent tracking lookups
                </h3>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Saved locally in your browser only.
                </p>
              </div>
              <button
                type="button"
                onClick={() => writeRecentLookups([])}
                className="min-h-9 cursor-pointer rounded-full border px-3.5 text-xs font-semibold"
                style={{
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-secondary)",
                }}
              >
                Clear history
              </button>
            </div>

            <ul className="flex flex-wrap gap-2.5">
              {recentLookups.map((item) => {
                const courier = COURIER_BY_ID.get(item.courierId);
                if (!courier) return null;
                return (
                  <li
                    key={`${item.courierId}-${item.code}`}
                    className="inline-flex items-center gap-3 rounded-full border py-1.5 pr-2 pl-4"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    <div className="flex items-baseline gap-2">
                      <span
                        className="text-xs font-bold"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {courier.name}
                      </span>
                      <span
                        className="font-mono text-xs tabular-nums"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {item.code}
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-label={`Track ${item.code} on ${courier.name}`}
                      onClick={() => {
                        setTrackingValue(item.code);
                        setSelectedCourierId(courier.id);
                        setManualOverride(true);
                        void launchCourier(courier, item.code);
                      }}
                      className="min-h-8 cursor-pointer rounded-full px-3 text-xs font-bold text-neutral-950"
                      style={{ backgroundColor: "var(--lime)" }}
                    >
                      Track ↗
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </section>

      {/* Dark Obsidian Directory & FAQ Section (mirroring bottom-right screenshot layout) */}
      {showDirectory ? (
        <section
          id="directory-section"
          className="mt-16 py-16 text-white"
          style={{ backgroundColor: "var(--bg-dark-section)" }}
        >
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p
                  className="text-xs font-bold tracking-wider uppercase"
                  style={{ color: "var(--lime)" }}
                >
                  Official Courier Directory
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  28 verified carriers. Zero detours.
                </h2>
              </div>
              <p className="text-sm text-zinc-400">
                {filteredCouriers.length === COURIERS.length
                  ? `Showing all ${COURIERS.length} verified portals`
                  : `Showing ${filteredCouriers.length} of ${COURIERS.length} carriers`}
              </p>
            </div>

            <search
              aria-label="Filter couriers"
              className="mb-8 grid gap-4 rounded-3xl border border-zinc-800 p-5"
              style={{ backgroundColor: "var(--bg-dark-card)" }}
            >
              <div className="flex flex-col gap-1.5">
                <label htmlFor={searchId} className="text-xs font-semibold text-zinc-300">
                  Search couriers
                </label>
                <input
                  id={searchId}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="search"
                  placeholder="Search by carrier, country, or domain (e.g. DHL, India Post, UK)..."
                  className="min-h-12 w-full rounded-2xl border border-zinc-700 bg-[#0d0e0c] px-4 py-2.5 text-base text-white placeholder:text-zinc-500"
                />
              </div>

              <fieldset>
                <legend className="mb-2.5 text-xs font-semibold text-zinc-300">
                  Filter by region
                </legend>
                <div className="flex flex-wrap gap-2">
                  {(["all", ...COURIER_REGIONS] as const).map((region) => {
                    const checked = selectedRegion === region;
                    return (
                      <label key={region} className="relative inline-flex cursor-pointer">
                        <input
                          type="radio"
                          name="region"
                          value={region}
                          checked={checked}
                          onChange={() => setSelectedRegion(region)}
                          className="peer absolute h-px w-px opacity-0"
                        />
                        <span
                          className="inline-flex min-h-9 items-center rounded-full border px-4 text-xs font-bold transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#d2ff26]"
                          style={{
                            backgroundColor: checked ? "var(--lime)" : "#0d0e0c",
                            borderColor: checked ? "var(--lime)" : "#3f3f46",
                            color: checked ? "#0a0a0a" : "#e4e4e7",
                          }}
                        >
                          {region === "all" ? "All" : region}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </search>

            {filteredCouriers.length > 0 ? (
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCouriers.map((courier) => (
                  <li
                    key={courier.id}
                    className="courier-card flex flex-col justify-between gap-5 rounded-3xl border border-zinc-200/90 bg-white p-5 text-neutral-950 transition-transform hover:-translate-y-0.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-xs font-black text-white"
                          style={{ backgroundColor: courier.accentColor }}
                        >
                          {courier.shortCode}
                        </span>
                        <div>
                          <h3 className="text-base font-extrabold tracking-tight leading-snug text-neutral-950">
                            <Link
                              href={`/couriers/${courier.id}`}
                              className="link-sweep text-neutral-950 no-underline"
                            >
                              {courier.name}
                            </Link>
                          </h3>
                          <p className="text-xs text-zinc-500 break-words">
                            {courier.officialDomain}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-bold text-zinc-700">
                        {courier.region}
                      </span>
                    </div>

                    <div className="grid gap-1 text-xs">
                      <p className="font-mono text-zinc-500">
                        Format: {courier.sampleFormat}
                      </p>
                      <p className="font-semibold text-zinc-800">
                        {courier.supportsDeepLink
                          ? "● Direct tracking deep-link"
                          : "○ Official portal + clipboard copy"}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setManualOverride(true);
                          setSelectedCourierId(courier.id);
                          if (courierSelectRef.current) {
                            courierSelectRef.current.setCustomValidity("");
                            syncControlAria(courierSelectRef.current);
                          }
                          if (cleanedTracking) {
                            void launchCourier(courier, cleanedTracking);
                          } else {
                            trackingInputRef.current?.focus();
                            trackingInputRef.current?.scrollIntoView({
                              behavior: "smooth",
                              block: "center",
                            });
                          }
                        }}
                        className="hover-roll-trigger min-h-10 flex-1 cursor-pointer rounded-full bg-neutral-950 px-3.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                      >
                        <KineticText>Track {courier.shortCode}</KineticText>{" "}
                        <span aria-hidden="true" className="hover-arrow">
                          ↗
                        </span>
                      </button>

                      <a
                        href={courier.portalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover-roll-trigger inline-flex min-h-10 flex-1 items-center justify-center gap-1 rounded-full border border-zinc-300 bg-white px-3.5 text-center text-xs font-bold text-neutral-950 no-underline transition-colors hover:border-neutral-950"
                      >
                        <KineticText>Open site</KineticText>
                        <span aria-hidden="true" className="hover-arrow">
                          ↗
                        </span>
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-3xl border border-dashed border-zinc-700 p-8 text-center text-sm text-zinc-400">
                No couriers matched your search. Try another carrier name or reset the region filter.
              </p>
            )}

            {/* How it works + FAQ */}
            <div
              id="how-it-works"
              className="mt-16 grid gap-8 border-t border-zinc-800 pt-14 lg:grid-cols-12"
            >
              <div className="lg:col-span-5">
                <p
                  className="text-xs font-bold tracking-wider uppercase"
                  style={{ color: "var(--lime)" }}
                >
                  Built for speed &amp; trust
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
                  How TrackDirect works &amp; FAQ.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  Designed so you never land on third-party tracking scrapers or phishing lookalikes. Just pick a courier or paste your number.
                </p>
              </div>

              <div id="faq-section" className="grid gap-3 lg:col-span-7">
                {FAQ_ITEMS.map((item, index) => {
                  const isOpen = openFaqIndex === index;
                  const panelId = `faq-panel-${index}`;
                  return (
                    <div
                      key={item.q}
                      className="rounded-2xl border border-zinc-800"
                      style={{ backgroundColor: "var(--bg-dark-card)" }}
                    >
                      <h3 className="text-sm font-bold text-white">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                          className="faq-trigger flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                        >
                          <span className="faq-question-text">{item.q}</span>
                          <span
                            aria-hidden="true"
                            className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black"
                            style={{
                              backgroundColor: isOpen ? "var(--lime)" : "#27272a",
                              color: isOpen ? "#0a0a0a" : "#ffffff",
                            }}
                          >
                            {isOpen ? "−" : "+"}
                          </span>
                        </button>
                      </h3>
                      {isOpen ? (
                        <div
                          id={panelId}
                          className="px-5 pb-4 text-xs leading-relaxed text-zinc-400"
                        >
                          {item.a}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
