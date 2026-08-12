import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ScopeChip } from "@/components/ui/scope-chip";
import { Toggle } from "@/components/ui/toggle";

export type ToolRisk = "low" | "medium" | "high";

const RISK_META: Record<ToolRisk, { label: string; tone: "neutral" | "warning" | "danger" }> = {
  low: { label: "Low risk", tone: "neutral" },
  medium: { label: "Medium risk", tone: "warning" },
  high: { label: "High risk", tone: "danger" },
};

export interface ToolAssignment {
  id: string;
  name: string;
  description?: string;
  risk: ToolRisk;
  /** Permission scopes this tool grants. */
  scopes: string[];
  enabled: boolean;
  /** When true, the value is inherited from the team default and shown muted. */
  inherited?: boolean;
}

export interface ToolAssignmentPanelProps {
  agentName: string;
  tools: ToolAssignment[];
  onToggle?: (toolId: string, enabled: boolean) => void;
  className?: string;
}

/**
 * Per-agent tool enablement. Each tool carries a risk label and the scopes it
 * grants; tools whose state is inherited from the team default are marked so
 * the operator knows when they are overriding versus following policy.
 */
export function ToolAssignmentPanel({
  agentName,
  tools,
  onToggle,
  className,
}: ToolAssignmentPanelProps) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-xl border border-border-soft bg-surface",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-2 border-b border-border-soft px-4 py-2.5">
        <h3 className="text-[13px] font-semibold text-primary">Tools — {agentName}</h3>
        <span className="text-[11px] tabular-nums text-tertiary">
          {tools.filter((t) => t.enabled).length}/{tools.length} enabled
        </span>
      </header>
      <ul>
        {tools.map((tool) => {
          const risk = RISK_META[tool.risk];
          return (
            <li
              key={tool.id}
              className="flex items-start gap-3 border-b border-border-soft px-4 py-3 last:border-b-0"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-[13px] font-medium text-primary">{tool.name}</span>
                  <Badge tone={risk.tone}>{risk.label}</Badge>
                  {tool.inherited && (
                    <span className="text-[10px] uppercase tracking-[0.06em] text-tertiary">
                      Team default
                    </span>
                  )}
                </div>
                {tool.description && (
                  <p className="mt-0.5 text-pretty text-[11px] text-secondary">{tool.description}</p>
                )}
                {tool.scopes.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {tool.scopes.map((s) => (
                      <ScopeChip key={s} scope={s} />
                    ))}
                  </div>
                )}
              </div>
              <Toggle
                checked={tool.enabled}
                onCheckedChange={(next) => onToggle?.(tool.id, next)}
                aria-label={`${tool.enabled ? "Disable" : "Enable"} ${tool.name}`}
                className={cn("mt-0.5", tool.inherited && "opacity-70")}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
