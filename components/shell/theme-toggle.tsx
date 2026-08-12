"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

/** The user's stored intent. "system" follows the OS live. */
export type ThemePreference = "light" | "dark" | "system";
/** The theme actually applied to the document after resolving "system". */
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "kansho.theme";
// The key this kit shipped with before the rename. Read once as a migration
// fallback so existing visitors keep their choice.
const LEGACY_STORAGE_KEY = "mmf.theme";

const CYCLE: ThemePreference[] = ["light", "dark", "system"];

function isPreference(value: string | null): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

function readStoredPreference(): ThemePreference {
  if (typeof window === "undefined") return "system";
  const current = window.localStorage.getItem(STORAGE_KEY);
  if (isPreference(current)) return current;
  const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
  if (isPreference(legacy)) return legacy;
  return "system";
}

function systemPrefersDark(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function resolveTheme(preference: ThemePreference): ResolvedTheme {
  if (preference === "system") return systemPrefersDark() ? "dark" : "light";
  return preference;
}

function subscribe(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === LEGACY_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

const NEXT_LABEL: Record<ThemePreference, string> = {
  light: "Switch to dark theme",
  dark: "Switch to system theme",
  system: "Switch to light theme",
};

export function useTheme() {
  const preference = React.useSyncExternalStore(
    subscribe,
    readStoredPreference,
    () => "system" as ThemePreference,
  );

  // One-time migration: carry a legacy-key choice onto the new key.
  React.useEffect(() => {
    if (!window.localStorage.getItem(STORAGE_KEY)) {
      const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (isPreference(legacy)) window.localStorage.setItem(STORAGE_KEY, legacy);
    }
  }, []);

  // Apply the resolved theme to <html>. While on "system", follow the OS live
  // via a matchMedia listener so a system-level switch flips the app instantly.
  React.useEffect(() => {
    const apply = () => {
      const resolved = resolveTheme(preference);
      document.documentElement.classList.toggle("dark", resolved === "dark");
    };
    apply();
    if (preference !== "system") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    mql.addEventListener("change", apply);
    return () => mql.removeEventListener("change", apply);
  }, [preference]);

  const setTheme = React.useCallback((next: ThemePreference) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
  }, []);

  const toggle = React.useCallback(() => {
    const current = readStoredPreference();
    const next = CYCLE[(CYCLE.indexOf(current) + 1) % CYCLE.length];
    setTheme(next);
  }, [setTheme]);

  return {
    theme: preference,
    resolvedTheme: resolveTheme(preference),
    setTheme,
    toggle,
  };
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={NEXT_LABEL[theme]}
      className={cn(
        // press-feedback declares the full colour transition set, so the old
        // transition-colors is folded into it (true push-button, §16).
        "relative inline-grid h-7 w-7 place-items-center rounded-full text-icon-muted outline-none press-feedback hover:bg-surface-hover hover:text-icon focus-visible:ring-2 focus-visible:ring-accent/50",
        className,
      )}
    >
      {/* Sun / moon / monitor is a genuine icon state-swap (§16): all three
          stay in the DOM and cross-fade with scale + blur via icon-swap. The
          active layer reflects the *preference*, which is hydration-safe. */}
      <ThemeIcon active={theme === "light"}>
        <Sun className="h-3.5 w-3.5" strokeWidth={1.8} />
      </ThemeIcon>
      <ThemeIcon active={theme === "dark"}>
        <Moon className="h-3.5 w-3.5" strokeWidth={1.8} />
      </ThemeIcon>
      <ThemeIcon active={theme === "system"}>
        <Monitor className="h-3.5 w-3.5" strokeWidth={1.8} />
      </ThemeIcon>
    </button>
  );
}

function ThemeIcon({
  active,
  children,
}: {
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute inset-0 grid place-items-center icon-swap-state",
        active ? "icon-swap-active" : "icon-swap-inactive",
      )}
    >
      {children}
    </span>
  );
}
