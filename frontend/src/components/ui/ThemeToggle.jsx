"use client";

import { useSyncExternalStore } from "react";

// Small icon button that switches between the light and dark theme.
// The "dark" class on <html> is the single source of truth: the inline script
// in the root layout already applies it before paint, and the toggle updates it
// here. Reading it through useSyncExternalStore keeps the icon in sync after
// hydration without a hydration mismatch and without setState inside an effect.
function subscribe(callback) {
  window.addEventListener("theme-change", callback);
  return () => window.removeEventListener("theme-change", callback);
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark");
}

// During the server render (and the hydration render) we assume dark, which
// matches the default class rendered by the layout.
function getServerSnapshot() {
  return true;
}

export default function ThemeToggle({ className = "" }) {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggleTheme() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);

    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // localStorage can be blocked in some browsers; the toggle still
      // works for the current session.
    }

    // Tell useSyncExternalStore that the store changed.
    window.dispatchEvent(new Event("theme-change"));
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`grid h-10 w-10 place-items-center rounded-xl border border-fg/10 text-fg/70 transition-colors hover:border-fg/30 hover:text-fg ${className}`}
    >
      {isDark ? (
        // Sun: click to go to light mode
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="h-4 w-4"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      ) : (
        // Moon: click to go to dark mode
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="h-4 w-4"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}
