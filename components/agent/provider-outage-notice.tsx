"use client";

import * as React from "react";
import { ChevronRight, Clock, CloudOff, Gauge, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Disclosure,
  DisclosureContent,
  DisclosureTrigger,
} from "@/components/ui/disclosure";

export type ProviderOutageVariant = "busy" | "rate-limited" | "timeout" | "outage";

interface VariantConfig {
  icon: LucideIcon;
  title: string;
  body: string;
}

/**
 * Per-variant defaults. The tone is warning/amber across all four — the icon
 * (not the colour) distinguishes them. Any default is overridable via the
 * `title` / `body` props.
 */
const VARIANTS: Record<ProviderOutageVariant, VariantConfig> = {
  busy: {
    icon: CloudOff,
    title: "Service is busy",
    body: "Service is busy — try again in a moment, or switch to a different model.",
  },
  "rate-limited": {
    icon: Gauge,
    title: "Rate limit reached",
    body: "You've hit the request limit — wait a moment, or switch to a different model.",
  },
  timeout: {
    icon: Clock,
    title: "Request timed out",
    body: "The model took too long to respond — try again, or switch to a different model.",
  },
  outage: {
    icon: CloudOff,
    title: "Service unavailable",
    body: "The provider is currently unavailable. Try again shortly.",
  },
};

export interface ProviderOutageNoticeProps {
  /** Selects the default icon + title + body. Defaults to "busy". */
  variant?: ProviderOutageVariant;
  /** Overrides the variant's default title. */
  title?: string;
  /** Overrides the variant's default body. */
  body?: string;
  /** When set, the action reads "Try again with {fallbackModel}". Omitted → "Retry". */
  fallbackModel?: string;
  /** Seconds until retry is allowed. While > 0 the action counts down and is disabled. */
  retryAfter?: number;
  /** Raw error / status / retry-after shown under the "View details" disclosure. */
  details?: React.ReactNode;
  /** Recovery handler. The action only renders when this is provided. */
  onRetry?: () => void;
  /** Full override of the action label (wins over the fallbackModel-derived label). */
  retryLabel?: string;
  className?: string;
}

/** 89 → "1:29", 9 → "0:09". */
function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/**
 * A warning-tone, provider-level notice shown inline in chat when the AI
 * provider is overloaded or down — the recoverable cousin of RetryFailureCard
 * (which is step-level and danger-tone).
 */
export function ProviderOutageNotice({
  variant = "busy",
  title,
  body,
  fallbackModel,
  retryAfter,
  details,
  onRetry,
  retryLabel,
  className,
}: ProviderOutageNoticeProps) {
  const config = VARIANTS[variant];
  const Icon = config.icon;
  const resolvedTitle = title ?? config.title;
  const resolvedBody = body ?? config.body;

  const [detailsOpen, setDetailsOpen] = React.useState(false);

  // Countdown. `seconds` is the seed derived from retryAfter; `remaining` ticks
  // down from it once per second.
  const seconds =
    typeof retryAfter === "number" && retryAfter > 0 ? Math.floor(retryAfter) : 0;
  const [remaining, setRemaining] = React.useState(seconds);

  // Reset the countdown when retryAfter changes by adjusting state during render —
  // React's sanctioned alternative to calling setState inside an effect.
  const [seededFor, setSeededFor] = React.useState(retryAfter);
  if (retryAfter !== seededFor) {
    setSeededFor(retryAfter);
    setRemaining(seconds);
  }

  const counting = remaining > 0;

  // The effect only owns the interval; the updater stays pure (React may run it
  // twice) and cleanup stops the timer once the count hits zero or the seed changes.
  React.useEffect(() => {
    // Only tick when there's an action the countdown actually gates.
    if (!counting || !onRetry) return;
    const id = setInterval(() => {
      setRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [counting, onRetry]);
  const actionLabel =
    retryLabel ?? (fallbackModel ? `Try again with ${fallbackModel}` : "Retry");

  return (
    <div
      className={cn(
        // Lighter warm wash: the orange-100 ramp step reads far easier than the
        // heavier amber alpha tint. The amber border + icon still carry the tone.
        "rounded-lg border border-warning-fg/30 bg-orange-100 p-4",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        {/* Same alpha token stacked over the wash — reads one step deeper
            without improvising a second opacity. */}
        <span
          aria-hidden="true"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-warning-bg text-warning-fg"
        >
          <Icon className="h-3.5 w-3.5" strokeWidth={2} />
        </span>

        <div className="min-w-0 flex-1">
          {/* Only the title + body are announced; the ticking countdown below
              sits outside this live region so it doesn't re-announce each second. */}
          <output className="block" aria-live="polite">
            <h3 className="text-balance text-[13px] font-semibold text-primary">
              {resolvedTitle}
            </h3>
            <p className="mt-1 text-pretty text-[12px] leading-[18px] text-secondary">
              {resolvedBody}
            </p>
          </output>

          {(details || onRetry) && (
            <div className="mt-3 flex flex-col gap-2">
              {details && (
                <Disclosure open={detailsOpen} onOpenChange={setDetailsOpen}>
                  <DisclosureTrigger
                    hideChevron
                    className="inline-flex w-fit items-center gap-1 rounded-sm text-[12px] text-tertiary transition-colors hover:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
                  >
                    <ChevronRight
                      aria-hidden="true"
                      strokeWidth={1.8}
                      className={cn(
                        "h-3.5 w-3.5 shrink-0 text-icon-muted transition-transform duration-200 ease-in-out-strong",
                        detailsOpen && "rotate-90",
                      )}
                    />
                    View details
                  </DisclosureTrigger>
                  {/* Enter-only: DisclosureContent unmounts on collapse (and the
                      consumer test relies on that), so exits can't animate. */}
                  <DisclosureContent className="animate-enter-up mt-2 max-h-32 overflow-auto rounded-md bg-surface px-2.5 py-2 font-mono text-[11px] leading-[16px] text-secondary">
                    {details}
                  </DisclosureContent>
                </Disclosure>
              )}

              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  disabled={counting}
                  className={cn(
                    "inline-flex w-fit items-center rounded-sm text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                    counting ? "text-tertiary" : "text-accent-strong hover:underline",
                  )}
                >
                  {actionLabel}
                  {counting && (
                    // whitespace-pre keeps the spaced middot — flex layout otherwise collapses the leading space
                    <span className="whitespace-pre text-tertiary tabular-nums">
                      {` · available in ${formatCountdown(remaining)}`}
                    </span>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
