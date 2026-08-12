import * as React from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { Tag } from "@/components/ui/tag";
import { Badge } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/icon-button";

export type TeamKind = "crew" | "flow" | "mission";

export interface TeamMember {
  id: string;
  name: string;
  /** Role label, e.g. "Researcher", "Reviewer". */
  role: string;
  /** Short responsibility chips. */
  responsibilities?: string[];
  lead?: boolean;
}

export interface AgentTeamBuilderProps {
  name: string;
  kind: TeamKind;
  members: TeamMember[];
  /** Agents available to add — rendered as a quiet pool below the roster. */
  available?: { id: string; name: string }[];
  onAdd?: (agentId: string) => void;
  onRemove?: (memberId: string) => void;
  className?: string;
}

const KIND_LABEL: Record<TeamKind, string> = {
  crew: "Crew",
  flow: "Flow",
  mission: "Mission",
};

/**
 * Assemble agents into a crew / flow / mission. Each seat carries a role
 * label and responsibility chips so the operator can see who owns what.
 */
export function AgentTeamBuilder({
  name,
  kind,
  members,
  available,
  onAdd,
  onRemove,
  className,
}: AgentTeamBuilderProps) {
  return (
    <section
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-border-soft bg-surface p-4",
        className,
      )}
    >
      <header className="flex items-center gap-2">
        <Badge tone="accent">{KIND_LABEL[kind]}</Badge>
        <h3 className="text-[14px] font-semibold text-primary">{name}</h3>
        <span className="ml-auto text-[11px] tabular-nums text-tertiary">
          {members.length} {members.length === 1 ? "agent" : "agents"}
        </span>
      </header>

      <ul className="flex flex-col gap-2">
        {/* One-shot entrance: React reuses nodes for stable keys, so only
            newly-added seats animate — no replay on rerender. */}
        {members.map((m) => (
          <li
            key={m.id}
            className="flex items-start gap-2.5 rounded-md border border-border-soft bg-surface-hover px-3 py-2 animate-enter-up"
          >
            <AgentDot tone="blue" size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate text-[13px] font-medium text-primary">{m.name}</span>
                <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-medium text-secondary">
                  {m.role}
                </span>
                {m.lead && <Badge tone="accent">Lead</Badge>}
              </div>
              {m.responsibilities && m.responsibilities.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1">
                  {m.responsibilities.map((r) => (
                    <Tag key={r}>{r}</Tag>
                  ))}
                </div>
              )}
            </div>
            {onRemove && (
              <IconButton
                aria-label={`Remove ${m.name}`}
                onClick={() => onRemove(m.id)}
                className="-mr-1 h-6 w-6 shrink-0 rounded-md press-feedback [&_svg]:h-3.5 [&_svg]:w-3.5"
              >
                <X strokeWidth={2} />
              </IconButton>
            )}
          </li>
        ))}
      </ul>

      {available && available.length > 0 && (
        <div className="flex flex-col gap-1.5 border-t border-border-soft pt-3">
          <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary">
            Available agents
          </span>
          <div className="flex flex-wrap gap-1.5">
            {available.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => onAdd?.(a.id)}
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-border-default bg-surface px-2 py-0.5 text-[11px] font-medium text-secondary outline-none press-feedback hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <Plus className="h-3 w-3" strokeWidth={2} />
                {a.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
