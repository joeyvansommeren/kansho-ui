import * as React from "react";
import {
  Check,
  CheckCheck,
  CircleSlash,
  Eye,
  MessageSquare,
  Pencil,
  Rocket,
  Terminal,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { ScopeChip } from "@/components/ui/scope-chip";
import { PermissionLegend } from "@/components/control-plane/permission-legend";
import { PERMISSION_TONE_CLASS, type PermissionTone } from "./setup-states";

export type PermissionVerb = "read" | "write" | "call" | "deploy" | "message-external";

const VERB_META: Record<PermissionVerb, { label: string; Icon: LucideIcon }> = {
  read: { label: "Read", Icon: Eye },
  write: { label: "Write", Icon: Pencil },
  call: { label: "Call", Icon: Terminal },
  deploy: { label: "Deploy", Icon: Rocket },
  "message-external": { label: "Message external", Icon: MessageSquare },
};

const GRANT_META: Record<PermissionTone, { label: string; Icon: LucideIcon }> = {
  allowed: { label: "Allowed", Icon: Check },
  scoped: { label: "Scoped", Icon: CheckCheck },
  denied: { label: "Denied", Icon: CircleSlash },
};

/* §12 status-chip fills — alpha-encoded tokens paired with the shared
   permission text tones so the grant reads as one chip, not loose text. */
const GRANT_BG: Record<PermissionTone, string> = {
  allowed: "bg-success-soft",
  scoped: "bg-warning-bg",
  denied: "bg-danger-soft",
};

export interface PermissionBoundary {
  verb: PermissionVerb;
  grant: PermissionTone;
  /** Resources this verb applies to, e.g. "repo:read-only", "vault/*". */
  scope?: string[];
}

export interface PermissionBoundaryInspectorProps {
  agentName: string;
  boundaries: PermissionBoundary[];
  className?: string;
}

/**
 * What an agent may read, write, call, deploy, or message externally — and
 * under what scope. The denied / scoped / allowed colour language matches the
 * capability matrix so a buyer learns one vocabulary across the family.
 */
export function PermissionBoundaryInspector({
  agentName,
  boundaries,
  className,
}: PermissionBoundaryInspectorProps) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-xl border border-border-soft bg-surface",
        className,
      )}
    >
      <header className="flex items-center gap-2.5 border-b border-border-soft px-4 py-3">
        <AgentDot tone="blue" size="sm" />
        <h3 className="text-[13px] font-semibold text-primary">{agentName}</h3>
        <span className="ml-auto text-[10px] uppercase tracking-[0.06em] text-tertiary">
          Permission boundary
        </span>
      </header>
      <ul>
        {boundaries.map((b) => {
          const verb = VERB_META[b.verb];
          const grant = GRANT_META[b.grant];
          const VerbIcon = verb.Icon;
          const GrantIcon = grant.Icon;
          return (
            <li
              key={b.verb}
              className="flex items-start gap-3 border-b border-border-soft px-4 py-2.5 last:border-b-0"
            >
              <VerbIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={1.8} />
              <div className="min-w-0 flex-1">
                <span className="text-[13px] font-medium text-primary">{verb.label}</span>
                {b.scope && b.scope.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {b.scope.map((s) => (
                      <ScopeChip key={s} scope={s} />
                    ))}
                  </div>
                )}
              </div>
              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-4",
                  GRANT_BG[b.grant],
                  PERMISSION_TONE_CLASS[b.grant],
                )}
              >
                <GrantIcon className="h-3 w-3" strokeWidth={2.2} />
                {grant.label}
              </span>
            </li>
          );
        })}
      </ul>
      <footer className="border-t border-border-soft px-4 py-1.5">
        {/* Same legend grammar as PermissionScopeMap — this matrix keeps its
            grant-tone vocabulary (allowed/scoped/denied), the map keeps its
            decision-mode one; both read as one family. */}
        <PermissionLegend
          items={(Object.keys(GRANT_META) as PermissionTone[]).map((t) => ({
            id: t,
            label: GRANT_META[t].label,
            Icon: GRANT_META[t].Icon,
            bg: GRANT_BG[t],
            fg: PERMISSION_TONE_CLASS[t],
          }))}
        />
      </footer>
    </section>
  );
}
