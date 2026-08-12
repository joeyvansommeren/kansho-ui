import * as React from "react";
import { Check, Lock, ShieldAlert, UserCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/ui/tag";
import { InlineConfirmButton } from "@/components/ui/inline-confirm-button";

export type PermissionDecision = "granted" | "denied" | "always" | "revoked";

const DECISION: Record<
  PermissionDecision,
  {
    label: string;
    Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    tone: "neutral" | "accent" | "success" | "warning" | "danger";
  }
> = {
  granted: { label: "Granted", Icon: Check, tone: "success" },
  denied: { label: "Denied", Icon: X, tone: "danger" },
  always: { label: "Always allow", Icon: ShieldAlert, tone: "accent" },
  revoked: { label: "Revoked", Icon: Lock, tone: "warning" },
};

export interface PermissionHistoryRowProps {
  title: string;
  scope: string;
  decision: PermissionDecision;
  actor?: { name: string; auto?: boolean };
  agent?: string;
  timestamp: string;
  rationale?: string;
  onRevoke?: () => void;
  onView?: () => void;
  /** When set and the request was denied, a "Re-request" action renders. */
  onReRequest?: () => void;
  className?: string;
}

export function PermissionHistoryRow({
  title,
  scope,
  decision,
  actor,
  agent,
  timestamp,
  rationale,
  onRevoke,
  onView,
  onReRequest,
  className,
}: PermissionHistoryRowProps) {
  const meta = DECISION[decision];
  const Icon = meta.Icon;

  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-md border border-border-soft bg-surface px-3 py-2.5 transition-colors hover:bg-surface-hover",
        className,
      )}
    >
      <span
        className={cn(
          // Tint fills bind the alpha-encoded tokens (2026-06-02 decision).
          "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full",
          decision === "granted" && "bg-success-soft text-success-strong",
          decision === "denied" && "bg-danger-soft text-danger-strong",
          decision === "always" && "bg-accent-soft text-accent",
          decision === "revoked" && "bg-warning-bg text-warning-fg",
        )}
      >
        <Icon className="h-3.5 w-3.5" strokeWidth={2.2} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-[13px] font-medium text-primary">
            {title}
          </span>
          <Tag tone={meta.tone}>{meta.label}</Tag>
          <span className="font-mono text-[11px] text-tertiary">{scope}</span>
        </div>
        {rationale && (
          <p className="mt-1 text-pretty text-[11px] leading-4 text-tertiary">
            {rationale}
          </p>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-tertiary">
          {actor && (
            <span className="inline-flex items-center gap-1">
              <UserCircle2 className="h-3 w-3" strokeWidth={2} />
              {actor.name}
              {actor.auto && (
                <span className="rounded-sm bg-surface-muted px-1 py-px text-[9px] uppercase tracking-[0.06em]">
                  auto
                </span>
              )}
            </span>
          )}
          {agent && <span className="font-mono">{agent}</span>}
          <span className="tabular-nums">{timestamp}</span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
        {/* before: pseudos extend the small text buttons to a ~40px effective
            hit area — vertically only, so the two neighbours never overlap. */}
        {onView && (
          <button
            type="button"
            onClick={onView}
            className="relative rounded-sm px-2 py-1 text-[11px] font-medium text-secondary outline-none transition-colors before:absolute before:inset-x-0 before:-inset-y-2 before:content-[''] hover:bg-surface-muted hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            View
          </button>
        )}
        {decision === "denied" && onReRequest && (
          // A denied request is a dead end without a next step — re-request asks
          // for the same scope again. Non-destructive, so a plain accent button.
          <button
            type="button"
            onClick={onReRequest}
            className="relative rounded-sm px-2 py-1 text-[11px] font-medium text-accent-strong outline-none transition-colors before:absolute before:inset-x-0 before:-inset-y-2 before:content-[''] hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            Re-request
          </button>
        )}
        {decision !== "denied" && decision !== "revoked" && onRevoke && (
          // Revoking a grant is destructive → two-click confirm (arm,
          // auto-revert, Escape) rather than a one-click button. The armed
          // state carries the sanctioned danger ring (§15) via Button.
          <InlineConfirmButton
            onConfirm={onRevoke}
            idleLabel="Revoke"
            confirmLabel="Confirm revoke?"
            className="press-feedback"
          />
        )}
      </div>
    </div>
  );
}
