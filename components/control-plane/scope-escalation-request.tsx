import * as React from "react";
import { ChevronRight, Clock, Minus, Plus, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { ApprovalActions } from "@/components/agent/approval-actions";
import { ScopeChip } from "@/components/ui/scope-chip";
import { Tag } from "@/components/ui/tag";
import { ApprovalCardBase } from "@/components/agent/approval-card-base";

export type EscalationRisk = "low" | "medium" | "high";

export interface EscalationScopeDelta {
  /** Resource the new scope touches — e.g. "postgres/audit_logs". */
  scope: string;
  /** Verbs being requested in addition to current scope. */
  add: string[];
  /** Verbs being removed (rare — e.g. revoke). */
  remove?: string[];
  /** Current effective verbs the agent has on this scope. */
  current?: string[];
}

export interface ScopeEscalationRequestProps {
  id: string;
  agent: { name: string; model?: string };
  /** Headline justification — one sentence. */
  rationale: string;
  /** Longer-form explanation of what the new permission unlocks. */
  detail?: string;
  risk: EscalationRisk;
  scopeDelta: EscalationScopeDelta[];
  /** Time the escalation will hold for if approved. */
  ttl?: string;
  /** Whether approval auto-grants future similar requests. */
  remember?: boolean;
  /** Mission this escalation belongs to. */
  mission?: { id: string; label: string };
  /** Shows disabled action chrome for static docs or design previews. */
  staticPreview?: boolean;
  onApprove?: () => void;
  onDeny?: () => void;
  onAlwaysAllow?: () => void;
  requestedAt?: string;
  className?: string;
}

const RISK_META: Record<EscalationRisk, { label: string; tone: "neutral" | "warning" | "danger" | "accent" | "success" }> = {
  low: { label: "Low risk", tone: "neutral" },
  medium: { label: "Medium risk", tone: "warning" },
  high: { label: "High risk", tone: "danger" },
};

export function ScopeEscalationRequest({
  id,
  agent,
  rationale,
  detail,
  risk,
  scopeDelta,
  ttl,
  remember,
  mission,
  staticPreview = false,
  onApprove,
  onDeny,
  onAlwaysAllow,
  requestedAt,
  className,
}: ScopeEscalationRequestProps) {
  const riskMeta = RISK_META[risk];
  const actions = [
    { id: "deny", label: "Deny", onClick: onDeny, variant: "ghost" as const },
    {
      id: "always",
      label: "Always allow",
      onClick: onAlwaysAllow,
      variant: "secondary" as const,
    },
    { id: "approve", label: "Approve once", onClick: onApprove, variant: "primary" as const },
  ];
  return (
    <ApprovalCardBase
      className={cn(
        "rounded-xl border-border-soft p-3",
        risk === "high" && "border-danger-strong/40",
        risk === "medium" && "border-warning-fg/40",
        className,
      )}
      headerIcon={(
        <ShieldAlert
          className={cn(
            "h-3.5 w-3.5 shrink-0",
            risk === "high"
              ? "text-danger-strong"
              : risk === "medium"
                ? "text-warning-fg"
                : "text-tertiary",
          )}
          strokeWidth={1.8}
        />
      )}
      header={(
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-balance text-[12px] font-semibold text-primary">Scope escalation</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
            {id}
          </span>
          <Tag tone={riskMeta.tone}>{riskMeta.label}</Tag>
          {requestedAt && (
            <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-tertiary">
              <Clock className="h-3 w-3" strokeWidth={1.8} />
              {requestedAt}
            </span>
          )}
        </div>
      )}
      summary={(
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <AgentDot tone="blue" size="sm" className="translate-y-[-1px]" />
              <span className="text-[12px] font-medium text-primary">{agent.name}</span>
              {agent.model && <span className="font-mono text-[10px] text-tertiary">{agent.model}</span>}
              {mission && (
                <span className="font-mono text-[10px] text-tertiary">· {mission.id}</span>
              )}
            </div>
            <p className="mt-0.5 text-pretty text-[13px] text-primary">{rationale}</p>
            {detail && (
              <p className="mt-1 text-pretty text-[11px] leading-4 text-tertiary">{detail}</p>
            )}
          </div>
        </div>
      )}
      details={(
        <ul className="mt-3 flex flex-col gap-1.5 rounded-md border border-border-soft bg-surface-hover p-2">
          {scopeDelta.map((d) => (
            <li key={d.scope} className="flex flex-col gap-1">
              <div className="font-mono text-[11px] text-primary">{d.scope}</div>
              {/* Scope verbs use the ScopeChip primitive so escalations speak
                  the same chip grammar as the permission matrices. The delta
                  reads through tone + a leading +/− icon rather than a glyph. */}
              <div className="flex flex-wrap items-center gap-1">
                {d.current?.map((c) => (
                  <ScopeChip key={`cur-${c}`} scope={c} tone="neutral" />
                ))}
                {d.current && d.current.length > 0 && d.add.length > 0 && (
                  <ChevronRight className="h-3 w-3 text-tertiary" strokeWidth={2} />
                )}
                {d.add.map((a) => (
                  <ScopeChip key={`add-${a}`} scope={a} tone="allowed" icon={Plus} />
                ))}
                {d.remove?.map((r) => (
                  <ScopeChip key={`rm-${r}`} scope={r} tone="denied" icon={Minus} />
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
      footer={(
        <footer className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-soft pt-2">
          <div className="flex items-center gap-2 text-[11px] text-tertiary">
            {ttl && <span className="tabular-nums">TTL {ttl}</span>}
            {remember && <span>· remembers decision</span>}
          </div>
          {/* Approve/deny are true push-buttons — press-feedback per §16, gated
              behind motion-safe so reduced motion collapses it entirely. */}
          <ApprovalActions
            actions={actions}
            staticPreview={staticPreview}
            className="flex flex-wrap items-center gap-2 motion-safe:[&_button]:press-feedback"
          />
        </footer>
      )}
    />
  );
}
