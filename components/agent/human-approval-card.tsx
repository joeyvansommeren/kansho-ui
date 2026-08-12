"use client";

import * as React from "react";
import { Clock4 } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { ApprovalActions } from "@/components/agent/approval-actions";
import { ApprovalCardBase } from "@/components/agent/approval-card-base";

export type ApprovalUrgency = "low" | "medium" | "high";

export interface HumanApprovalCardProps {
  agent: { name: string; initials?: string };
  action: string;
  summary?: string;
  urgency?: ApprovalUrgency;
  waitingFor?: string;
  diffLines?: { added?: number; removed?: number };
  /** Shows disabled action chrome for static docs or design previews. */
  staticPreview?: boolean;
  onApprove?: () => void;
  onDeny?: () => void;
  onReview?: () => void;
  className?: string;
}

// Medium/high urgency draw a real tinted hairline. That physical border swaps
// the card onto `shadow-subtle` (ringless) — `shadow-card` already carries a
// 1px ring layer, and a border must never double it (design.md §14/§21).
const URGENCY_BORDER: Record<ApprovalUrgency, string> = {
  low: "",
  medium: "border border-warning-fg/40 shadow-subtle",
  high: "border border-danger-strong/40 shadow-subtle",
};

const URGENCY_TAG: Record<ApprovalUrgency, string> = {
  low: "bg-surface-muted text-tertiary",
  medium: "bg-warning-bg text-warning-fg",
  high: "bg-danger-soft text-danger-fg",
};

export function HumanApprovalCard({
  agent,
  action,
  summary,
  urgency = "medium",
  waitingFor,
  diffLines,
  staticPreview = false,
  onApprove,
  onDeny,
  onReview,
  className,
}: HumanApprovalCardProps) {
  // Review-first: when a diff is reviewable, reviewing must lead and carry the
  // strongest affordance (approving unseen changes should never be the easy path).
  // Approve steps down to a confirming secondary so it can't outrank Review;
  // Deny stays last. Order here is also DOM/focus order (Review → Approve → Deny).
  const reviewLeads = Boolean(onReview);
  const actions = [
    { id: "review", label: "Review diff", onClick: onReview, variant: "primary" as const },
    {
      id: "approve",
      label: "Approve",
      onClick: onApprove,
      variant: reviewLeads ? ("secondary" as const) : ("primary" as const),
    },
    { id: "deny", label: "Deny", onClick: onDeny, variant: "secondary" as const },
  ];

  return (
    <ApprovalCardBase
      className={cn(URGENCY_BORDER[urgency], className)}
      headerIcon={<AgentDot tone="blue" size="md" />}
      header={(
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-medium text-secondary">
            {agent.name}
          </span>
          <span className="text-[12px] text-tertiary">requests</span>
          <span className="text-balance text-[13px] font-semibold text-primary">
            {action}
          </span>
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em]",
              URGENCY_TAG[urgency],
            )}
          >
            {urgency}
          </span>
        </div>
      )}
      summary={summary}
      details={(
        <>
          {(diffLines || waitingFor) && (
            <div className="mt-2 flex items-center gap-3 text-[11px] text-tertiary tabular-nums">
              {diffLines && (
                <span>
                  <span className="text-success-strong">+{diffLines.added ?? 0}</span>{" "}
                  <span className="text-danger-strong">−{diffLines.removed ?? 0}</span>{" "}
                  lines
                </span>
              )}
              {waitingFor && (
                <span className="inline-flex items-center gap-1">
                  <Clock4 className="h-3 w-3" strokeWidth={2} />
                  waiting {waitingFor}
                </span>
              )}
            </div>
          )}
        </>
      )}
      footer={(
        <ApprovalActions
          actions={actions}
          staticPreview={staticPreview}
          className="mt-3 flex flex-wrap items-center gap-2"
        />
      )}
    />
  );
}
