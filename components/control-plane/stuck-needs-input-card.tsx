import * as React from "react";
import { Clock, HelpCircle, MessageSquare, Pause } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { Button } from "@/components/ui/button";
import { ApprovalActions } from "@/components/agent/approval-actions";

export type StuckReason = "needs-input" | "blocked" | "permission" | "tool-failure" | "ambiguous";

export interface StuckNeedsInputCardProps {
  id: string;
  reason: StuckReason;
  /** What the agent is stuck on, one paragraph. */
  question: string;
  /** Optional context — the step or operation that produced the question. */
  context?: string;
  /** Concrete answer choices to surface for fast resolution. */
  options?: { id: string; label: string; tone?: "neutral" | "accent" | "danger" }[];
  agent: { name: string; model?: string };
  mission?: { id: string; label: string };
  waitedFor?: string;
  /** Shows disabled answer choices for static docs or design previews. */
  staticPreview?: boolean;
  onAnswer?: (optionId: string) => void;
  onOpenThread?: () => void;
  className?: string;
}

const REASON_META: Record<
  StuckReason,
  { label: string; bg: string; fg: string; Icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }
> = {
  "needs-input": { label: "Needs input", bg: "bg-warning-bg", fg: "text-warning-fg", Icon: HelpCircle },
  blocked: { label: "Blocked", bg: "bg-danger-soft", fg: "text-danger-strong", Icon: Pause },
  permission: { label: "Permission", bg: "bg-warning-bg", fg: "text-warning-fg", Icon: Pause },
  "tool-failure": { label: "Tool failure", bg: "bg-danger-soft", fg: "text-danger-strong", Icon: Pause },
  ambiguous: { label: "Ambiguous", bg: "bg-warning-bg", fg: "text-warning-fg", Icon: HelpCircle },
};

export function StuckNeedsInputCard({
  id,
  reason,
  question,
  context,
  options,
  agent,
  mission,
  waitedFor,
  staticPreview = false,
  onAnswer,
  onOpenThread,
  className,
}: StuckNeedsInputCardProps) {
  const meta = REASON_META[reason];
  const Icon = meta.Icon;
  const showOptions = !!options?.length && (staticPreview || onAnswer);
  const answerActions =
    options?.map((option) => ({
      id: option.id,
      label: option.label,
      onClick: onAnswer ? () => onAnswer(option.id) : undefined,
      variant:
        option.tone === "accent"
          ? ("primary" as const)
          : option.tone === "danger"
            ? ("destructive" as const)
            : ("secondary" as const),
    })) ?? [];

  return (
    <article
      className={cn(
        "flex flex-col gap-3 overflow-hidden rounded-xl border border-border-soft bg-surface p-3",
        className,
      )}
    >
      <header className="flex flex-wrap items-center gap-2">
        <span className={cn("inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em]", meta.bg, meta.fg)}>
          <Icon className="h-2.5 w-2.5" strokeWidth={2.4} />
          {meta.label}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
          {id}
        </span>
        {mission && (
          <span className="truncate text-[11px] text-secondary">
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">{mission.id}</span> · {mission.label}
          </span>
        )}
        {waitedFor && (
          <span className="ml-auto inline-flex items-center gap-1 text-[10px] tabular-nums text-tertiary">
            <Clock className="h-3 w-3" strokeWidth={1.8} />
            waiting {waitedFor}
          </span>
        )}
      </header>

      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <AgentDot tone="blue" size="sm" className="translate-y-[-1px]" />
            <span className="text-[12px] font-medium text-primary">{agent.name}</span>
            {agent.model && (
              <span className="font-mono text-[10px] text-tertiary">{agent.model}</span>
            )}
          </div>
          <p className="mt-0.5 text-pretty text-[13px] text-primary">{question}</p>
          {context && (
            <p className="mt-1 rounded-md border border-border-soft bg-surface-hover px-2 py-1.5 font-mono text-[11px] leading-4 text-secondary">
              {context}
            </p>
          )}
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-end gap-2">
        {onOpenThread && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onOpenThread}
            className="motion-safe:press-feedback"
          >
            <MessageSquare className="h-3 w-3" strokeWidth={1.8} />
            Open thread
          </Button>
        )}
        {/* Answer choices are true push-buttons — press-feedback per §16,
            gated behind motion-safe so reduced motion collapses it entirely. */}
        {showOptions && (
          <ApprovalActions
            actions={answerActions}
            staticPreview={staticPreview}
            previewLabel="Static preview — answers disabled"
            className="flex flex-wrap items-center gap-2 motion-safe:[&_button]:press-feedback"
          />
        )}
      </footer>
    </article>
  );
}
