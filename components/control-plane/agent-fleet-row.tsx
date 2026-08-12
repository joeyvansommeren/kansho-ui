import * as React from "react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { StatusPill, type ToolStatus } from "@/components/agent/status-pill";
import { CostChip } from "@/components/agent/cost-chip";
import { Tag } from "@/components/ui/tag";
import { InteractiveContainer } from "@/components/ui/interactive-container";

export interface AgentFleetItem {
  id: string;
  name: string;
  model: string;
  role?: string;
  status: ToolStatus;
  /** Current mission ID and short label. */
  mission?: { id: string; label: string };
  uptime?: string;
  load?: number; // 0..1
  tokens?: number;
  cost?: number;
  /** Branch or workspace label. */
  branch?: string;
  /** Short skill chips. */
  skills?: string[];
}

export interface AgentFleetRowProps {
  agent: AgentFleetItem;
  selected?: boolean;
  onClick?: () => void;
  trailing?: React.ReactNode;
  className?: string;
}

/** Inline dot separator for metadata lines. */
function Dot() {
  return <span className="text-tertiary">&middot;</span>;
}

export function AgentFleetRow({
  agent,
  selected = false,
  onClick,
  trailing,
  className,
}: AgentFleetRowProps) {
  const loadPct = typeof agent.load === "number" ? Math.round(agent.load * 100) : null;

  // Build line-2 segments: model, role, mission. Each segment carries its own
  // stable key so the separator Fragments below can reuse it — an index key
  // would shift when optional segments (role, mission) appear or disappear.
  const line2Segments: React.ReactElement[] = [];
  line2Segments.push(
    <span key="model" className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
      {agent.model}
    </span>,
  );
  if (agent.role) {
    line2Segments.push(
      <span key="role" className="text-[11px] text-tertiary">{agent.role}</span>,
    );
  }
  if (agent.mission) {
    line2Segments.push(
      <span key="mission" className="inline-flex items-center gap-1">
        <span className="font-mono text-[10px]">{agent.mission.id}</span>
        <span className="truncate text-pretty text-[11px] text-secondary">{agent.mission.label}</span>
      </span>,
    );
  }

  // Build line-3 segments: branch, uptime (dot-separated text). Skills render
  // as quiet §12 chips after the text run, capped at 4 with a "+n" overflow.
  const line3Segments: React.ReactElement[] = [];
  if (agent.branch) {
    line3Segments.push(
      <span key="branch" className="font-mono text-[10px]">{agent.branch}</span>,
    );
  }
  if (agent.uptime) {
    line3Segments.push(
      <span key="uptime" className="text-[11px] tabular-nums text-tertiary">{agent.uptime} uptime</span>,
    );
  }
  const visibleSkills = agent.skills?.slice(0, 4) ?? [];
  const skillOverflow = (agent.skills?.length ?? 0) - visibleSkills.length;

  return (
    <InteractiveContainer
      onClick={onClick}
      pressed={selected}
      className={cn(
        "flex w-full items-start gap-3 border-b border-border-soft px-4 py-2.5 text-left transition-colors last:border-b-0",
        onClick && !selected && "hover:bg-surface-hover",
        selected && "bg-accent-soft",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        {/* Line 1 — identity + state */}
        <div className="flex flex-wrap items-center gap-2">
          <AgentDot tone="blue" size="sm" />
          <span className="truncate text-[12.5px] font-medium text-primary">{agent.name}</span>
          <StatusPill status={agent.status} />
        </div>
        {/* Line 2 — mission */}
        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-tertiary">
          {line2Segments.map((seg, i) => (
            <React.Fragment key={seg.key}>
              {i > 0 && <Dot />}
              {seg}
            </React.Fragment>
          ))}
        </div>
        {/* Line 3 — lifecycle + capability */}
        {(line3Segments.length > 0 || visibleSkills.length > 0) && (
          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-tertiary">
            {line3Segments.map((seg, i) => (
              <React.Fragment key={seg.key}>
                {i > 0 && <Dot />}
                {seg}
              </React.Fragment>
            ))}
            {visibleSkills.length > 0 && (
              <span className="inline-flex flex-wrap items-center gap-1">
                {visibleSkills.map((s) => (
                  <Tag key={s}>{s}</Tag>
                ))}
                {skillOverflow > 0 && (
                  <span className="text-[10px] tabular-nums text-tertiary">+{skillOverflow}</span>
                )}
              </span>
            )}
          </div>
        )}
      </div>
      {/* Right rail */}
      <div className="hidden flex-col items-end gap-1 sm:flex">
        {loadPct !== null && (
          <span className="inline-flex items-center gap-1 text-[11px] text-tertiary">
            <span className="tabular-nums">{loadPct}%</span>
            <span className="relative h-1 w-16 overflow-hidden rounded-full bg-surface-muted">
              <span
                className={cn(
                  "absolute inset-y-0 left-0 rounded-full transition-[width] duration-200 ease-out",
                  loadPct >= 85
                    ? "bg-danger-strong"
                    : loadPct >= 65
                      ? "bg-warning-fg"
                      : "bg-accent",
                )}
                style={{ width: `${loadPct}%` }}
              />
            </span>
          </span>
        )}
        {(agent.tokens || agent.cost) && (
          <CostChip tokens={agent.tokens} cost={agent.cost} />
        )}
      </div>
      {trailing}
    </InteractiveContainer>
  );
}

export interface AgentFleetCardProps {
  agent: AgentFleetItem;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}

export function AgentFleetCard({
  agent,
  selected = false,
  onClick,
  className,
}: AgentFleetCardProps) {
  const loadPct = typeof agent.load === "number" ? Math.round(agent.load * 100) : null;
  return (
    <InteractiveContainer
      onClick={onClick}
      pressed={selected}
      className={cn(
        "flex w-full flex-col gap-2 rounded-lg border bg-surface p-3 text-left transition-colors",
        selected
          ? "border-accent ring-2 ring-accent/20"
          : "border-border-soft hover:border-border-default hover:bg-surface-hover",
        className,
      )}
    >
      <header className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <AgentDot tone="blue" size="md" />
            <span className="truncate text-[13px] font-medium text-primary">{agent.name}</span>
            <StatusPill status={agent.status} />
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
            <span>{agent.model}</span>
            {agent.role && <span className="font-sans normal-case">{agent.role}</span>}
          </div>
        </div>
      </header>
      {agent.mission && (
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
            {agent.mission.id}
          </span>
          <p className="mt-0.5 line-clamp-2 text-pretty text-[12px] text-secondary">{agent.mission.label}</p>
        </div>
      )}
      {(loadPct !== null || agent.tokens || agent.cost) && (
        <div className="flex flex-col gap-1">
          {loadPct !== null && (
            <span className="inline-flex items-center gap-1 text-[10px] text-tertiary">
              <span className="tabular-nums">{loadPct}%</span>
              <span className="relative h-1 w-20 overflow-hidden rounded-full bg-surface-muted">
                <span
                  className={cn(
                    "absolute inset-y-0 left-0 rounded-full transition-[width] duration-200 ease-out",
                    loadPct >= 85
                      ? "bg-danger-strong"
                      : loadPct >= 65
                        ? "bg-warning-fg"
                        : "bg-accent",
                  )}
                  style={{ width: `${loadPct}%` }}
                />
              </span>
            </span>
          )}
          {(agent.tokens || agent.cost) && (
            <CostChip tokens={agent.tokens} cost={agent.cost} />
          )}
        </div>
      )}
    </InteractiveContainer>
  );
}
