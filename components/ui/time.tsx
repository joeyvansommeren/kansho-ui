"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TimeProps
  extends Omit<React.TimeHTMLAttributes<HTMLTimeElement>, "title"> {
  /** The moment to display. Accepts a Date, an ISO string, or epoch ms. */
  value: Date | string | number;
  /** Override the absolute string shown in the native tooltip. */
  title?: string;
  ref?: React.Ref<HTMLTimeElement>;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function toDate(value: Date | string | number): Date {
  return value instanceof Date ? value : new Date(value);
}

/** Short absolute label used before mount and for anything older than a day. */
function absolute(target: number): string {
  const d = new Date(target);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}

/** Relative label. Seconds carry "ago"; the compact tiers stay terse. */
function relative(target: number, now: number): string {
  const diff = Math.max(0, now - target);
  if (diff < MINUTE) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}m`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)}h`;
  return absolute(target);
}

/**
 * Live relative timestamp. Renders a static absolute label on the server and
 * first client paint (hydration-safe), then switches to a relative label that
 * ticks every second under a minute and every minute thereafter. The full
 * timestamp is always available in the `title` tooltip and the `dateTime` attr.
 */
export function Time({ value, title, className, ref, ...props }: TimeProps) {
  const target = toDate(value).getTime();
  const iso = Number.isNaN(target) ? undefined : new Date(target).toISOString();
  // `null` until mounted — keeps server and first client render identical.
  const [now, setNow] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (Number.isNaN(target)) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const n = Date.now();
      setNow(n);
      // Re-arm at the current cadence: 1s while under a minute, then 60s.
      timer = setTimeout(tick, Math.abs(n - target) < MINUTE ? 1000 : MINUTE);
    };
    // Kick off just after mount (not synchronously in the effect body) so the
    // server and first client paint stay on the static absolute label.
    timer = setTimeout(tick, 0);
    return () => clearTimeout(timer);
  }, [target]);

  const display = Number.isNaN(target)
    ? String(value)
    : now === null
      ? absolute(target)
      : relative(target, now);

  return (
    <time
      ref={ref}
      dateTime={iso}
      // The fallback tooltip depends on the viewer's locale/timezone, which
      // the server can't know — so it only renders after mount (`now` is set),
      // keeping server and first client paint identical, like `display`.
      title={title ?? (iso && now !== null ? new Date(target).toLocaleString() : undefined)}
      className={cn("tabular-nums", className)}
      {...props}
    >
      {display}
    </time>
  );
}
