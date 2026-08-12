import * as React from "react";
import { Tooltip } from "@/components/ui/tooltip";

export interface AssigneeChip {
  initials: string;
  name?: string;
  tone?: "neutral" | "accent" | "avatar" | "badge";
}

export function AssigneeStack({
  assignees,
  maxVisible = 3,
}: {
  assignees: AssigneeChip[];
  maxVisible?: number;
}) {
  if (assignees.length === 0) return null;
  const visible = assignees.slice(0, maxVisible);
  const overflow = assignees.slice(maxVisible);

  return (
    <div className="flex -space-x-1.5" aria-label="Assignees">
      {visible.map((assignee) => (
        <Tooltip
          // Content-derived key — initials + name identify an assignee, so
          // reordering or filtering the stack keeps tooltip/focus state with
          // the right avatar (an index key would not).
          key={`${assignee.initials}-${assignee.name ?? ""}`}
          content={assignee.name ?? assignee.initials}
          side="top"
        >
          {/* Not a button — avatars carry no action. A focusable span keeps
              the tooltip keyboard-reachable without nesting an interactive
              element inside an interactive card. */}
          <span
            tabIndex={0}
            role="img"
            aria-label={assignee.name ?? assignee.initials}
            className="rounded-full border border-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <span className="grid h-5 w-5 place-items-center rounded-full bg-surface-muted text-[9px] font-semibold uppercase text-secondary">
              {assignee.initials}
            </span>
          </span>
        </Tooltip>
      ))}
      {overflow.length > 0 && (
        <Tooltip
          content={overflow.map((assignee) => assignee.name ?? assignee.initials).join(", ")}
          side="top"
        >
          <span
            tabIndex={0}
            role="img"
            aria-label={`More assignees: ${overflow.map((assignee) => assignee.name ?? assignee.initials).join(", ")}`}
            className="rounded-full border border-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            {/* Mirror the visible-avatar structure (button border-surface ring +
                inner h-5 w-5 bordered circle) so the overflow badge is the exact
                same size and baseline as the avatars beside it. */}
            <span className="grid h-5 w-5 place-items-center rounded-full border border-border-soft bg-surface-muted text-[9px] font-semibold tabular-nums text-secondary">
              +{overflow.length}
            </span>
          </span>
        </Tooltip>
      )}
    </div>
  );
}
