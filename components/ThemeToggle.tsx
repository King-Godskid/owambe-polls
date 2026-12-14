"use client";

import { useEffect, useSyncExternalStore } from "react";

const themeChangeEvent = "owambe-theme-change";

function subscribeToTheme(callback: () => void) {
  window.addEventListener(themeChangeEvent, callback);
  return () => window.removeEventListener(themeChangeEvent, callback);
}

function getThemeSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getServerThemeSnapshot() {
  return false;
}

export default function ThemeToggle() {
  const isDark = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("owambe-polls-theme");
    const shouldUseDark =
      savedTheme === "dark" ||
      (savedTheme !== "light" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);

    document.documentElement.classList.toggle("dark", shouldUseDark);
    window.dispatchEvent(new Event(themeChangeEvent));
  }, []);

  function toggleTheme() {
    const nextIsDark = !getThemeSnapshot();
    document.documentElement.classList.toggle("dark", nextIsDark);
    window.localStorage.setItem(
      "owambe-polls-theme",
      nextIsDark ? "dark" : "light",
    );
    window.dispatchEvent(new Event(themeChangeEvent));
  }

  return (
    <button
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      className="fixed right-4 top-4 z-50 inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 bg-white/95 px-4 py-2 text-sm font-bold text-slate-800 shadow-lg backdrop-blur transition hover:-translate-y-0.5 hover:border-fuchsia-400 hover:text-fuchsia-800 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-500 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100 dark:hover:border-amber-300 dark:hover:text-amber-200 dark:focus-visible:outline-amber-300"
      onClick={toggleTheme}
      type="button"
    >
      <span aria-hidden="true">{isDark ? "☀" : "☾"}</span>
      <span>{isDark ? "Light" : "Dark"}</span>
    </button>
  );
}
