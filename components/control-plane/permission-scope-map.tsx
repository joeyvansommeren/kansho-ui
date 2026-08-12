import * as React from "react";
import {
  Check,
  Lock,
  Minus,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Disclosure,
  DisclosureContent,
  DisclosureTrigger,
} from "@/components/ui/disclosure";
import { PermissionLegend } from "@/components/control-plane/permission-legend";
import { PERMISSION_TONE_CLASS } from "@/components/ui/tone";

/**
 * Decision mode — how a permission was assigned, not what it resolves to.
 * Five-state by design. For the resolved effective-permission vocabulary
 * (allowed / scoped / denied), see `PermissionTone` in agent-setup/setup-states.
 */
export type ScopeMode = "granted" | "denied" | "ask" | "auto" | "inherited";

export interface ScopePermission {
  /** Short verb — read, write, exec, delete, network. */
  action: string;
  mode: ScopeMode;
  /** When mode is "auto", a short note such as "matches allowlist". */
  note?: string;
}

export interface ScopeGroup {
  id: string;
  /** Group label — e.g. "database/postgres/audit_logs". */
  scope: string;
  /** Optional tier hint — workspace, project, run. */
  tier?: "workspace" | "project" | "run";
  description?: string;
  permissions: ScopePermission[];
}

export interface PermissionScopeMapProps {
  groups: ScopeGroup[];
  className?: string;
  caption?: string;
}

const MODE_META: Record<
  ScopeMode,
  { Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; bg: string; fg: string; label: string }
> = {
  granted: { Icon: Check, bg: "bg-success-soft", fg: PERMISSION_TONE_CLASS.allowed, label: "Granted" },
  denied: { Icon: X, bg: "bg-danger-soft", fg: PERMISSION_TONE_CLASS.denied, label: "Denied" },
  ask: { Icon: ShieldAlert, bg: "bg-warning-bg", fg: "text-warning-fg", label: "Ask" },
  auto: { Icon: ShieldCheck, bg: "bg-accent-soft", fg: "text-accent-strong", label: "Auto" },
  inherited: { Icon: Minus, bg: "bg-surface-muted", fg: "text-tertiary", label: "Inherited" },
};

const TIER_TONE = {
  workspace: "bg-badge-soft text-accent-strong",
  project: "bg-accent-soft text-accent-strong",
  run: "bg-warning-bg text-warning-fg",
} as const;

export function PermissionScopeMap({
  groups,
  className,
  caption,
}: PermissionScopeMapProps) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border border-border-soft bg-surface",
        className,
      )}
    >
      {caption && (
        <header className="border-b border-border-soft bg-surface-hover px-3 py-2 text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary">
          {caption}
        </header>
      )}
      <ul className="divide-y divide-border-soft">
        {groups.map((g) => (
          <li key={g.id} className="px-3 py-2.5">
            {/* Groups collapse via the kit Disclosure (default open) — the
                chevron now genuinely expands, and long scope lists stay tamed. */}
            <Disclosure defaultOpen>
              <DisclosureTrigger className="flex w-full items-center gap-2 rounded-sm text-left">
                <span className="flex flex-1 flex-wrap items-center gap-2">
                  <Lock className="h-3 w-3 shrink-0 text-tertiary" strokeWidth={1.8} aria-hidden="true" />
                  <span className="font-mono text-[12px] text-primary">{g.scope}</span>
                  {g.tier && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em]",
                        TIER_TONE[g.tier],
                      )}
                    >
                      {g.tier}
                    </span>
                  )}
                </span>
              </DisclosureTrigger>
              <DisclosureContent>
                <div className="flex flex-col gap-2 pt-2">
                  {g.description && (
                    <p className="text-pretty text-[11px] leading-4 text-tertiary">{g.description}</p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {g.permissions.map((p) => {
                      const meta = MODE_META[p.mode];
                      const Icon = meta.Icon;
                      return (
                        <span
                          key={p.action}
                          className={cn(
                            // rounded-sm matches ScopeChip so the family shares one chip grammar.
                            "inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em]",
                            meta.bg,
                            meta.fg,
                          )}
                        >
                          <Icon className="h-2.5 w-2.5" strokeWidth={2.4} aria-hidden="true" />
                          {/* Decision mode is conveyed to the eye by icon + colour;
                              announce it to assistive tech too — this is a security surface. */}
                          <span className="sr-only">{meta.label}: </span>
                          {p.action}
                        </span>
                      );
                    })}
                  </div>
                  {g.permissions.some((p) => p.note) && (
                    <ul className="flex flex-col gap-0.5">
                      {g.permissions.map((p) =>
                        p.note ? (
                          <li
                            key={`note-${p.action}`}
                            className="flex items-center gap-1.5 text-[10px] leading-4 text-tertiary"
                          >
                            <span className={cn("font-mono uppercase", MODE_META[p.mode].fg)}>
                              {p.action}
                            </span>
                            <span aria-hidden>·</span>
                            <span>{p.note}</span>
                          </li>
                        ) : null,
                      )}
                    </ul>
                  )}
                </div>
              </DisclosureContent>
            </Disclosure>
          </li>
        ))}
      </ul>
      <footer className="border-t border-border-soft bg-surface-hover px-3 py-1.5">
        <PermissionLegend
          items={(Object.keys(MODE_META) as ScopeMode[]).map((m) => {
            const meta = MODE_META[m];
            return { id: m, label: meta.label, Icon: meta.Icon, bg: meta.bg, fg: meta.fg };
          })}
        />
      </footer>
    </section>
  );
}
