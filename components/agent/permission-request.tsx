"use client";

import * as React from "react";
import { Pencil, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { ApprovalActions } from "@/components/agent/approval-actions";
import { Tag } from "@/components/ui/tag";
import { ApprovalCardBase } from "@/components/agent/approval-card-base";

export interface PermissionScope {
  label: string;
  detail?: string;
}

export interface PermissionRequestProps {
  title: string;
  rationale: string;
  scopes: PermissionScope[];
  risk?: "low" | "medium" | "high";
  /** Shows disabled action chrome for static docs or design previews. */
  staticPreview?: boolean;
  onApprove?: () => void;
  onDeny?: () => void;
  onAlwaysAllow?: () => void;
  onEdit?: () => void;
  className?: string;
}

// Tint fills bind the alpha-encoded tokens (2026-06-02 decision) — never
// opaque-token + opacity utility.
const RISK_TONE = {
  low: "bg-success-soft text-success-strong",
  medium: "bg-warning-bg text-warning-fg",
  high: "bg-danger-soft text-danger-fg",
};

export function PermissionRequest({
  title,
  rationale,
  scopes,
  risk = "medium",
  staticPreview = false,
  onApprove,
  onDeny,
  onAlwaysAllow,
  onEdit,
  className,
}: PermissionRequestProps) {
  const actions = [
    { id: "approve", label: "Approve", onClick: onApprove, variant: "primary" as const },
    { id: "deny", label: "Deny", onClick: onDeny, variant: "secondary" as const },
    {
      id: "always",
      label: "Always allow for this agent",
      onClick: onAlwaysAllow,
      variant: "ghost" as const,
    },
  ];

  return (
    <ApprovalCardBase
      className={className}
      headerIcon={(
        <span className="grid h-7 w-7 place-items-center rounded-full bg-warning-bg text-warning-fg">
          <ShieldAlert className="h-3.5 w-3.5" strokeWidth={2} />
        </span>
      )}
      header={(
        <div className="flex items-center gap-2">
          <h3 className="text-balance text-[13px] font-semibold text-primary">{title}</h3>
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em]",
              RISK_TONE[risk],
            )}
          >
            {risk} risk
          </span>
        </div>
      )}
      summary={rationale}
      details={(
        <div className="mt-3 rounded-md bg-surface-muted/50 p-2.5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary">
              Requested scope
            </span>
            {(staticPreview || onEdit) && (
              <button
                type="button"
                onClick={onEdit}
                disabled={staticPreview}
                className={cn(
                  // before: pseudo lifts the tiny text button to a ~40px
                  // effective hit area without growing the visual.
                  "relative inline-flex items-center gap-1 rounded-sm text-[11px] text-secondary outline-none transition-colors before:absolute before:-inset-2 before:content-[''] hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50",
                  staticPreview && "opacity-60",
                )}
              >
                <Pencil className="h-3 w-3" strokeWidth={2} />
                Edit
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {scopes.map((s) => (
              <Tag key={s.label} tone="accent">
                {s.label}
              </Tag>
            ))}
          </div>
          {scopes.some((s) => s.detail) && (
            <ul className="mt-2 space-y-0.5 font-mono text-[11px] text-tertiary">
              {scopes.map((s) =>
                s.detail ? (
                  <li key={`${s.label}-detail`}>
                    <span className="text-secondary">{s.label}</span>{" "}
                    <span>{s.detail}</span>
                  </li>
                ) : null,
              )}
            </ul>
          )}
        </div>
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
