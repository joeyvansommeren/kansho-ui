import * as React from "react";
import {
  Bot,
  Building2,
  MessageSquare,
  Timer,
  User,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MEMORY_LAYER_META, type MemoryLayer } from "./memory-types";

const LAYER_ICON: Record<MemoryLayer, LucideIcon> = {
  conversation: MessageSquare,
  session: Timer,
  user: User,
  organization: Building2,
  "agent-private": Bot,
};

export interface MemoryLayerStat {
  layer: MemoryLayer;
  /** Number of facts currently stored in this layer. */
  factCount: number;
  /** Short retention note, e.g. "until thread ends", "30d", "permanent". */
  retention: string;
  /** Optional secondary note, e.g. "3 awaiting promotion". */
  note?: string;
}

export interface MemoryLayerOverviewProps {
  layers: MemoryLayerStat[];
  selectedLayer?: MemoryLayer | null;
  onSelect?: (layer: MemoryLayer) => void;
  className?: string;
}

export function MemoryLayerOverview({
  layers,
  selectedLayer,
  onSelect,
  className,
}: MemoryLayerOverviewProps) {
  return (
    <ul
      className={cn(
        "grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {layers.map((l) => {
        const meta = MEMORY_LAYER_META[l.layer];
        const Icon = LAYER_ICON[l.layer];
        const selected = selectedLayer === l.layer;
        const interactive = Boolean(onSelect);
        const content = (
          <>
            <div className="flex items-center gap-2">
              <span className="inline-grid h-7 w-7 place-items-center rounded-lg bg-surface-muted text-icon-muted">
                <Icon className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className="text-[13px] font-medium text-primary">{meta.label}</span>
              <span className="ml-auto text-[12px] tabular-nums text-tertiary">
                {l.factCount}
              </span>
            </div>
            <p className="text-pretty text-[11px] leading-4 text-tertiary">{meta.blurb}</p>
            <div className="flex items-center gap-2 text-[11px] text-tertiary">
              <span className="tabular-nums">retention {l.retention}</span>
              {l.note && (
                <>
                  <span aria-hidden>·</span>
                  <span className="text-secondary">{l.note}</span>
                </>
              )}
            </div>
          </>
        );

        return (
          <li key={l.layer}>
            {interactive ? (
              <button
                type="button"
                onClick={() => onSelect?.(l.layer)}
                aria-pressed={selected}
                className={cn(
                  "flex w-full flex-col gap-2 rounded-xl border bg-surface p-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50",
                  // accent-soft is alpha-encoded and dark-aware (stronger on #111)
                  selected
                    ? "border-accent/40 bg-accent-soft"
                    : "border-border-soft hover:bg-surface-hover",
                )}
              >
                {content}
              </button>
            ) : (
              <div className="flex flex-col gap-2 rounded-xl bg-surface p-3 shadow-card">
                {content}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
