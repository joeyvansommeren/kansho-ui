import * as React from "react";
import { cn } from "@/lib/utils";
import { StatusDot } from "@/components/agent/status-dot";
import type { StatusType } from "@/components/agent/status-types";

export interface AgentIdentityChipProps {
  /** Agent or actor name. */
  name: string;
  /** Short role or tool type, e.g. "orchestrator", "search". */
  role?: string;
  /**
   * Lead with a status dot (compact, for dense feeds) or an avatar (for
   * cards and headers). Defaults to a dot.
   */
  variant?: "dot" | "avatar";
  /** Status that colours the leading dot. Only used by the `dot` variant. */
  status?: StatusType;
  /** Render as a bordered chip rather than bare inline text. */
  bordered?: boolean;
  className?: string;
}

/**
 * The smallest unit of agent identity: who acted, in what role. Used inline in
 * activity feeds, as a card byline, and anywhere an agent needs naming without
 * a full fleet row.
 */
export function AgentIdentityChip({
  name,
  role,
  variant = "dot",
  status = "running",
  bordered = false,
  className,
}: AgentIdentityChipProps) {
  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-baseline gap-1 text-[11px] leading-none",
        bordered &&
          "rounded-full border border-border-soft bg-surface px-1.5 py-0.5",
        className,
      )}
    >
      {variant === "avatar" ? (
        // Identity-only monogram — a real avatar tile, visibly distinct from the status-dot variant.
        <span
          aria-hidden
          className="inline-grid h-4 w-4 shrink-0 place-items-center self-center rounded-full bg-avatar text-[8px] font-semibold leading-none text-white"
        >
          {name.charAt(0).toUpperCase()}
        </span>
      ) : (
        <StatusDot status={status} className="self-center" />
      )}
      <span className="truncate font-medium text-primary">{name}</span>
      {role && (
        <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
          {role}
        </span>
      )}
    </span>
  );
}
