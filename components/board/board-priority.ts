export type BoardPriority = "low" | "medium" | "high" | "urgent";

// Chip fills bind alpha-encoded tokens (badge-soft / danger-soft), never
// opaque-token + opacity (ratified 2026-06-02). Dots render in currentColor
// per §12, so each stays legible on its own tint — including "low", whose
// dot would otherwise vanish against the surface-muted fill.
export const BOARD_PRIORITY_META: Record<
  BoardPriority,
  { label: string; dot: string; chip: string }
> = {
  low: {
    label: "Low",
    dot: "bg-current",
    chip: "bg-surface-muted text-tertiary",
  },
  medium: {
    label: "Medium",
    dot: "bg-current",
    chip: "bg-badge-soft text-accent-strong",
  },
  high: {
    label: "High",
    dot: "bg-current",
    chip: "bg-warning-bg text-warning-fg",
  },
  urgent: {
    label: "Urgent",
    dot: "bg-current",
    chip: "bg-danger-soft text-danger-strong",
  },
};
