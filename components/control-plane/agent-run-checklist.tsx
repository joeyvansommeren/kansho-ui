import * as React from "react";
import {
  AlertTriangle,
  Check,
  CircleDashed,
  Clock,
  Pause,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/loaders/spinner";
import { CostChip } from "@/components/agent/cost-chip";

export type ChecklistItemStatus =
  | "pending"
  | "running"
  | "success"
  | "error"
  | "skipped"
  | "paused"
  | "needs-input";

export interface AgentRunChecklistItem {
  id: string;
  label: string;
  detail?: string;
  status: ChecklistItemStatus;
  /** Either an agent name or "human" — appears as the actor. */
  actor?: string;
  duration?: string;
  tokens?: number;
  cost?: number;
  children?: AgentRunChecklistItem[];
}

export interface AgentRunChecklistProps {
  items: AgentRunChecklistItem[];
  /** Compact density removes the right-side meta column. */
  density?: "comfortable" | "compact";
  className?: string;
  caption?: string;
}

const ICON: Record<
  ChecklistItemStatus,
  { Icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>; bg: string; fg: string; ring?: string }
> = {
  // Tinted fills bind alpha-encoded tokens per the 2026-06-02 decision.
  // `running` carries no static icon — it renders the live <Spinner>.
  // paused is neutral (status-meta.ts ruling): warning tints stay for attention.
  pending: { Icon: Clock, bg: "bg-surface-muted", fg: "text-tertiary" },
  running: { bg: "bg-accent-soft", fg: "text-accent" },
  success: { Icon: Check, bg: "bg-success-soft", fg: "text-success-strong" },
  error: { Icon: AlertTriangle, bg: "bg-danger-soft", fg: "text-danger-strong" },
  skipped: { Icon: CircleDashed, bg: "bg-surface-muted", fg: "text-tertiary" },
  paused: { Icon: Pause, bg: "bg-surface-muted", fg: "text-tertiary" },
  "needs-input": {
    Icon: User,
    bg: "bg-warning-bg",
    fg: "text-warning-fg",
    ring: "ring-2 ring-warning-fg/30",
  },
};

// Textual status names so the colour-coded glyph isn't the sole state carrier
// for screen readers.
const STATUS_LABEL: Record<ChecklistItemStatus, string> = {
  pending: "Pending",
  running: "Running",
  success: "Success",
  error: "Failed",
  skipped: "Skipped",
  paused: "Paused",
  "needs-input": "Needs input",
};

function Row({
  item,
  depth,
  density,
  last,
}: {
  item: AgentRunChecklistItem;
  depth: number;
  density: "comfortable" | "compact";
  last: boolean;
}) {
  const meta = ICON[item.status];
  const Icon = meta.Icon;
  const indent = depth * 18;
  return (
    <div className="relative">
      <div
        className="flex items-start gap-2.5 py-1.5"
        style={{ paddingLeft: indent }}
      >
        <span
          className={cn(
            // Colour cross-fades when a step's status flips (pending→running→done).
            "relative mt-0.5 inline-grid h-5 w-5 shrink-0 place-items-center rounded-full transition-colors duration-150",
            meta.bg,
            meta.fg,
            meta.ring,
          )}
        >
          {Icon ? (
            <Icon className="h-2.5 w-2.5" strokeWidth={2.4} />
          ) : (
            <Spinner size="xs" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span
              className={cn(
                "truncate text-[12px] font-medium",
                item.status === "success" ? "text-secondary" : "text-primary",
                item.status === "skipped" && "text-tertiary",
              )}
            >
              <span className="sr-only">{STATUS_LABEL[item.status]}: </span>
              {item.label}
            </span>
            {item.actor && (
              <span className="ml-auto truncate font-mono text-[10px] text-tertiary">
                {item.actor}
              </span>
            )}
          </div>
          {item.detail && (
            <p className="mt-0.5 line-clamp-2 text-pretty text-[11px] leading-4 text-tertiary">
              {item.detail}
            </p>
          )}
        </div>
        {density === "comfortable" && (
          <div className="flex shrink-0 items-center gap-1.5 text-[10px] text-tertiary">
            {item.duration && (
              <span className="tabular-nums">{item.duration}</span>
            )}
            {(item.tokens || item.cost) && (
              <CostChip tokens={item.tokens} cost={item.cost} />
            )}
          </div>
        )}
      </div>
      {item.children && item.children.length > 0 && (
        <div className="relative flex flex-col">
          {/* §19 nesting connector — a quiet w-px line dropping from the
              parent's status icon to thread the sub-steps as one timeline. */}
          <span
            aria-hidden
            className="absolute bottom-3 top-0.5 w-px bg-border-default"
            style={{ left: indent + 10 }}
          />
          {item.children.map((c, i) => (
            <Row
              key={c.id}
              item={c}
              depth={depth + 1}
              density={density}
              last={i === item.children!.length - 1}
            />
          ))}
        </div>
      )}
      {!last && (
        <span
          aria-hidden
          className="absolute bottom-0 left-0 h-px w-full bg-border-soft"
        />
      )}
    </div>
  );
}

export function AgentRunChecklist({
  items,
  density = "comfortable",
  className,
  caption,
}: AgentRunChecklistProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border-soft bg-surface",
        className,
      )}
    >
      {caption && (
        <header className="border-b border-border-soft bg-surface-hover px-3 py-2 text-balance text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary">
          {caption}
        </header>
      )}
      <div className="flex flex-col px-2 py-1">
        {items.map((item, i) => (
          <Row
            key={item.id}
            item={item}
            depth={0}
            density={density}
            last={i === items.length - 1}
          />
        ))}
      </div>
    </div>
  );
}
