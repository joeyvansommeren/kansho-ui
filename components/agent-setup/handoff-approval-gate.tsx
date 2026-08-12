"use client";

import * as React from "react";
import { ArrowRight, Check, PencilLine, Shuffle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { Button } from "@/components/ui/button";
import { ScopeChip } from "@/components/ui/scope-chip";
import { StatusPill } from "@/components/agent/status-pill";
import { HANDOFF_META, type HandoffState } from "./setup-states";

export type GateAction = "approve" | "deny" | "edit-scope" | "reroute";

export interface HandoffApprovalGateProps {
  id: string;
  source: string;
  target: string;
  /** What is about to be handed off. */
  summary: string;
  /** Scope the handoff will operate under — shown so the user can edit it. */
  scope: string[];
  /** Resolved outcome. When unset, the gate is still awaiting a decision. */
  decision?: HandoffState;
  onAction?: (action: GateAction) => void;
  className?: string;
}

/**
 * A human gate before a handoff begins. The operator can approve, deny, edit
 * the scope, or reroute. Action buttons are always visible (not hover-only)
 * so the decision is reachable; once resolved the gate shows the outcome.
 */
export function HandoffApprovalGate({
  id,
  source,
  target,
  summary,
  scope,
  decision,
  onAction,
  className,
}: HandoffApprovalGateProps) {
  const resolved = decision !== undefined && decision !== "pending";
  const meta = HANDOFF_META[decision ?? "pending"];
  return (
    <article
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-surface p-3",
        resolved ? "border-border-soft" : "border-warning-fg/40 bg-warning-bg",
        className,
      )}
    >
      <header className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
          {id}
        </span>
        <StatusPill status={meta.pill} label={meta.label} />
        {!resolved && (
          <span className="ml-auto text-[10px] uppercase tracking-[0.06em] text-warning-fg">
            Needs decision
          </span>
        )}
      </header>

      <div className="flex items-center gap-2 text-[12px] font-medium text-primary">
        <AgentDot tone="blue" size="sm" />
        <span className="truncate">{source}</span>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={2} />
        <AgentDot tone="green" size="sm" />
        <span className="truncate">{target}</span>
      </div>

      <p className="text-pretty text-[12px] text-secondary">{summary}</p>

      <div className="flex flex-col gap-1">
        <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary">
          Scope
        </span>
        <div className="flex flex-wrap gap-1">
          {scope.map((s) => (
            <ScopeChip key={s} scope={s} />
          ))}
        </div>
      </div>

      {!resolved && (
        <footer className="flex flex-wrap items-center gap-2 border-t border-border-soft pt-3">
          <Button size="sm" variant="primary" className="press-feedback" onClick={() => onAction?.("approve")}>
            <Check className="h-3.5 w-3.5" strokeWidth={2} />
            Approve
          </Button>
          <Button size="sm" variant="secondary" className="press-feedback" onClick={() => onAction?.("edit-scope")}>
            <PencilLine className="h-3.5 w-3.5" strokeWidth={2} />
            Edit scope
          </Button>
          <Button size="sm" variant="secondary" className="press-feedback" onClick={() => onAction?.("reroute")}>
            <Shuffle className="h-3.5 w-3.5" strokeWidth={2} />
            Reroute
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="ml-auto press-feedback text-danger-strong hover:bg-danger-soft focus-visible:ring-danger-strong/20"
            onClick={() => onAction?.("deny")}
          >
            <X className="h-3.5 w-3.5" strokeWidth={2} />
            Deny
          </Button>
        </footer>
      )}
    </article>
  );
}
