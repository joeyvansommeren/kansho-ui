import {
  AlertTriangle,
  Ban,
  Check,
  CircleDashed,
  Clock,
  Loader2,
  Pause,
  type LucideIcon,
} from "lucide-react";
import type { StatusType } from "./status-types";

/**
 * The unified status vocabulary — a superset of StatusType that adds "blocked"
 * (policy/auth halts, used by StatusGlyph/ThinkingProcess). StatusType values
 * are assignable directly, so StatusType-typed call sites pass straight through.
 *
 * This module is the single source for every per-status presentation table:
 * StatusGlyph, StatusPill, and StatusDot all consume it. Presentation lives
 * here so the concept has one colour language rather than parallel dialects.
 */
export type GlyphStatus = StatusType | "blocked";

/**
 * Lucide fallback icons per status. The kit's *live* running renderer is the
 * BrailleLoader (via <Spinner>, components/loaders/spinner.tsx) — Loader2 is
 * kept only as a static stand-in for tables that need a LucideIcon.
 */
export const STATUS_ICON: Record<GlyphStatus, LucideIcon> = {
  pending: Clock,
  running: Loader2,
  success: Check,
  error: AlertTriangle,
  skipped: CircleDashed,
  paused: Pause,
  blocked: Ban,
};

export const STATUS_LABEL: Record<GlyphStatus, string> = {
  pending: "Pending",
  running: "Running",
  success: "Success",
  error: "Failed",
  skipped: "Skipped",
  paused: "Paused",
  blocked: "Blocked",
};

/**
 * Tinted bg/fg pairs for the badge/circle presentations (StatusPill, the
 * StatusGlyph circle). Ruling (2026-07-12): **paused is neutral** — it's a
 * user-initiated, non-alarming state carried by the Pause icon; warning tints
 * stay reserved for `blocked`/attention states. This reconciles StatusPill's
 * old warning-tinted paused with StatusGlyph's already-neutral one.
 */
export const STATUS_TINT: Record<GlyphStatus, { bg: string; fg: string }> = {
  pending: { bg: "bg-surface-muted", fg: "text-tertiary" },
  running: { bg: "bg-accent-soft", fg: "text-accent" },
  success: { bg: "bg-success-soft", fg: "text-success-strong" },
  error: { bg: "bg-danger-soft", fg: "text-danger-strong" },
  skipped: { bg: "bg-surface-muted", fg: "text-tertiary" },
  paused: { bg: "bg-surface-muted", fg: "text-tertiary" },
  blocked: { bg: "bg-warning-bg", fg: "text-warning-fg" },
};

/**
 * Solid dot fills — a deliberately different presentation from STATUS_TINT (the
 * monitoring family reads dots at a glance, not tinted circles). paused is
 * neutral per the ruling above, using a stronger neutral (`bg-secondary`) than
 * pending's faint `bg-tertiary` so the two stay distinguishable. Dots have no
 * `blocked` concept, so this table stays keyed by StatusType.
 */
export const STATUS_DOT_CLASS: Record<StatusType, string> = {
  pending: "bg-tertiary",
  running: "bg-accent",
  success: "bg-success-strong",
  error: "bg-danger-strong",
  skipped: "bg-transparent ring-1 ring-inset ring-border-strong",
  paused: "bg-secondary",
};
