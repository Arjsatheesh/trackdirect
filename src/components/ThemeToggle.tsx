"use client";

import { useEffect, useState } from "react";

function getSystemScheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getRenderedScheme(): "light" | "dark" {
  if (typeof document === "undefined") return "light";
  const meta = document.querySelector('meta[name="color-scheme"]');
  const content = meta?.getAttribute("content");
  if (content === "light" || content === "dark") return content;
  return getSystemScheme();
}

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const sync = () => setIsDark(getRenderedScheme() === "dark");
    sync();

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    mediaQuery.addEventListener("change", sync);

    const onStorage = (event: StorageEvent) => {
      if (event.key !== "color-scheme") return;
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) {
        meta.setAttribute(
          "content",
          event.newValue === "light" || event.newValue === "dark"
            ? event.newValue
            : "light dark"
        );
      }
      sync();
    };
    window.addEventListener("storage", onStorage);

    return () => {
      mediaQuery.removeEventListener("change", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const handleToggle = () => {
    const meta = document.querySelector('meta[name="color-scheme"]');
    const target = getRenderedScheme() === "dark" ? "light" : "dark";
    const system = getSystemScheme();

    try {
      if (target === system) {
        localStorage.removeItem("color-scheme");
        meta?.setAttribute("content", "light dark");
      } else {
        localStorage.setItem("color-scheme", target);
        meta?.setAttribute("content", target);
      }
    } catch {
      meta?.setAttribute("content", target === system ? "light dark" : target);
    }

    setIsDark(target === "dark");
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isDark}
      className="inline-flex min-h-10 min-w-[74px] cursor-pointer items-center justify-center rounded-full border px-3.5 text-sm font-bold shadow-xs transition-colors"
      style={{
        borderColor: "#ffffff",
        backgroundColor: "#ffffff",
        color: "#b91c1c",
      }}
    >
      <span className="theme-option-dark" aria-hidden="true">
        Dark
      </span>
      <span className="theme-option-light" aria-hidden="true">
        Light
      </span>
      <span className="visually-hidden">
        {isDark ? "Switch to light color theme" : "Switch to dark color theme"}
      </span>
    </button>
  );
}
