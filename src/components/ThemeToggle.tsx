"use client";

import { useEffect, useState } from "react";

function getRenderedScheme(): "light" | "dark" {
  if (typeof document === "undefined") return "light";
  const meta = document.querySelector('meta[name="color-scheme"]');
  return meta?.getAttribute("content") === "dark" ? "dark" : "light";
}

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const sync = () => setIsDark(getRenderedScheme() === "dark");
    sync();

    const onStorage = (event: StorageEvent) => {
      if (event.key !== "color-scheme") return;
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) {
        meta.setAttribute("content", event.newValue === "dark" ? "dark" : "light");
      }
      sync();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const handleToggle = () => {
    const meta = document.querySelector('meta[name="color-scheme"]');
    const target = getRenderedScheme() === "dark" ? "light" : "dark";
    try {
      if (target === "light") {
        localStorage.removeItem("color-scheme");
      } else {
        localStorage.setItem("color-scheme", "dark");
      }
    } catch {
      // Ignore storage errors in restricted contexts.
    }
    meta?.setAttribute("content", target);
    setIsDark(target === "dark");
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isDark}
      className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full border px-3.5 text-xs font-semibold transition-colors"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-subtle)",
        color: "var(--text-primary)",
      }}
    >
      <span className="theme-option-dark" aria-hidden="true">
        Dark
      </span>
      <span className="theme-option-light" aria-hidden="true">
        Light
      </span>
      <span className="visually-hidden">
        {isDark ? "Switch to light theme" : "Switch to dark theme"}
      </span>
    </button>
  );
}
