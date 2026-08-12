import * as React from "react";
import { ArrowRight, GitBranch } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export type LinkMatchType = "capability" | "modality" | "workspace" | "fallback";

const MATCH_META: Record<LinkMatchType, { label: string; tone: "accent" | "info" | "neutral" }> = {
  capability: { label: "Capability", tone: "accent" },
  modality: { label: "Modality", tone: "info" },
  workspace: { label: "Workspace", tone: "info" },
  fallback: { label: "Fallback", tone: "neutral" },
};

export interface AgentLinkingRuleProps {
  /** Source agent the task originates from. */
  from: string;
  /** Target agent the task is routed to. */
  to: string;
  match: LinkMatchType;
  /** The condition, e.g. "needs image generation" or "workspace = design-system". */
  condition: string;
  /** Priority order when multiple rules match (lower fires first). */
  priority?: number;
  enabled?: boolean;
  className?: string;
}

/**
 * One routing rule: when a task from `from` matches `condition` by the given
 * match type, route it to `to`. Fallback rules catch everything unmatched.
 */
export function AgentLinkingRule({
  from,
  to,
  match,
  condition,
  priority,
  enabled = true,
  className,
}: AgentLinkingRuleProps) {
  const meta = MATCH_META[match];
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-lg border border-border-soft bg-surface p-3",
        !enabled && "opacity-55",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <GitBranch className="h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={1.8} />
        <Badge tone={meta.tone}>{meta.label}</Badge>
        {typeof priority === "number" && (
          <span className="font-mono text-[10px] tabular-nums text-tertiary">P{priority}</span>
        )}
        {!enabled && (
          <span className="ml-auto text-[10px] uppercase tracking-[0.06em] text-tertiary">
            Disabled
          </span>
        )}
      </div>
      <div className="flex items-center gap-2 text-[12px] font-medium text-primary">
        <span className="truncate">{from}</span>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={2} />
        <span className="truncate">{to}</span>
      </div>
      <p className="text-pretty text-[11px] text-secondary">
        <span className="text-tertiary">when</span> {condition}
      </p>
    </div>
  );
}
