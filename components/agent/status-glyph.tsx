"use client";

import * as React from "react";
import { AlertCircle, Ban, Check, Circle, Minus, Pause, type LucideIcon } from "lucide-react";
import { BrailleLoader } from "@/components/loaders/braille-loader";
import { cn } from "@/lib/utils";
import { STATUS_TINT, type GlyphStatus } from "./status-meta";

/**
 * The unified reasoning/status glyph vocabulary (defined in status-meta.ts; a
 * superset of StatusType that adds "blocked" for policy/auth halts). Re-exported
 * here so existing `import { GlyphStatus } from "./status-glyph"` sites keep
 * working.
 */
export type { GlyphStatus } from "./status-meta";

export type StatusGlyphSize = "sm" | "md" | "lg";

export interface StatusGlyphProps {
  status: GlyphStatus;
  /**
   * Accessible name. When provided the glyph is announced as an image
   * (role="img"); when omitted the glyph is decorative (aria-hidden) and the
   * parent is responsible for conveying status in text — colour alone never
   * carries the meaning (design.md §21).
   */
  label?: string;
  size?: StatusGlyphSize;
  /** Subtle "waiting" pulse on the pending dot (e.g. a queued reasoning step). */
  pulse?: boolean;
  className?: string;
}

interface SizeConfig {
  box: string;
  icon: string;
  dot: string;
  braille: string;
}

const SIZE: Record<StatusGlyphSize, SizeConfig> = {
  sm: { box: "h-3.5 w-3.5", icon: "h-2.5 w-2.5", dot: "h-1.5 w-1.5", braille: "text-[13px]" },
  md: { box: "h-4 w-4", icon: "h-3 w-3", dot: "h-2 w-2", braille: "text-[15px]" },
  lg: { box: "h-[18px] w-[18px]", icon: "h-3 w-3", dot: "h-2 w-2", braille: "text-[16px]" },
};

/**
 * The glyph's own icon per status ("running" is handled separately by the
 * BrailleLoader). The tinted fills come from the shared STATUS_TINT table; the
 * icon set is glyph-specific (a filled dot for pending, Minus for skipped), so
 * it stays local.
 */
const GLYPH_ICON: Record<Exclude<GlyphStatus, "running">, LucideIcon> = {
  pending: Circle,
  paused: Pause,
  success: Check,
  blocked: Ban,
  error: AlertCircle,
  skipped: Minus,
};

/**
 * Stacking order for the cross-fading status layers. "running" leads so the
 * live BrailleLoader is the first child — the primary live indicator — matching
 * the StatusPill convention.
 */
const SWAP_ORDER: GlyphStatus[] = [
  "running",
  "pending",
  "paused",
  "success",
  "blocked",
  "error",
  "skipped",
];

/**
 * The kit's single reasoning/status glyph: a tinted circle carrying a status
 * icon, with a BrailleLoader for the running state. All status layers stay
 * mounted and cross-fade via the icon-swap utilities (design.md §16), so a step
 * ticking pending→running→success reads as one glyph changing state rather than
 * a hard swap. Colour never carries status alone — pass `label` for an
 * announced glyph, or leave it off when a labelled parent already names it.
 */
export function StatusGlyph({
  status,
  label,
  size = "md",
  pulse = false,
  className,
}: StatusGlyphProps) {
  const s = SIZE[size];
  const a11y = label
    ? ({ role: "img", "aria-label": label } as const)
    : ({ "aria-hidden": true } as const);

  return (
    <span
      {...a11y}
      className={cn("relative inline-grid shrink-0 place-items-center", s.box, className)}
    >
      {SWAP_ORDER.map((layer) => {
        const active = layer === status;

        if (layer === "running") {
          return (
            <span
              key="running"
              className={cn(
                "absolute inset-0 grid place-items-center text-accent icon-swap-state",
                active ? "icon-swap-active" : "icon-swap-inactive",
              )}
            >
              {/* Kept mounted for the cross-fade but paused while inactive, so
                  idle rows don't run an animation interval. */}
              <BrailleLoader name="braille" paused={!active} aria-hidden className={s.braille} />
            </span>
          );
        }

        const { bg, fg } = STATUS_TINT[layer];
        const Icon = GLYPH_ICON[layer];
        const isDot = layer === "pending";

        return (
          <span
            key={layer}
            className={cn(
              "absolute inset-0 grid place-items-center rounded-full icon-swap-state",
              bg,
              fg,
              active ? "icon-swap-active" : "icon-swap-inactive",
              isDot &&
                pulse &&
                active &&
                "motion-safe:animate-[reasoning-pulse_1.6s_ease-in-out_infinite]",
            )}
          >
            {isDot ? (
              <Circle className={cn(s.dot, "fill-current")} strokeWidth={0} />
            ) : (
              <Icon className={s.icon} strokeWidth={2.3} />
            )}
          </span>
        );
      })}
    </span>
  );
}
