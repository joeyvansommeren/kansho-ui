import * as React from "react";
import { ArrowRight, CalendarClock, FileCheck, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { StatusPill } from "@/components/agent/status-pill";
import { HANDOFF_META, type HandoffState } from "./setup-states";

export interface HandoffContractCardProps {
  id: string;
  state: HandoffState;
  source: { name: string; role?: string };
  target: { name: string; role?: string; human?: boolean };
  /** What the target is being asked to do. */
  taskSummary: string;
  /** The artifact the source expects back. */
  expectedArtifact: string;
  deadline?: string;
  /** How completion must be proven. */
  proofRequirement?: string;
  className?: string;
}

/**
 * The contract behind a handoff: who is asking whom to do what, what comes
 * back, by when, and how it is proven. The state pill tracks where the
 * handoff stands (pending → accepted / rejected / rerouted / expired).
 */
export function HandoffContractCard({
  id,
  state,
  source,
  target,
  taskSummary,
  expectedArtifact,
  deadline,
  proofRequirement,
  className,
}: HandoffContractCardProps) {
  return (
    <article
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-border-soft bg-surface p-3",
        className,
      )}
    >
      <header className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
          {id}
        </span>
        <StatusPill
          status={HANDOFF_META[state].pill}
          label={HANDOFF_META[state].label}
        />
      </header>

      <div className="flex items-center gap-2">
        <Party name={source.name} role={source.role} />
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={2} />
        <Party name={target.name} role={target.role} human={target.human} />
      </div>

      <div className="rounded-md border border-border-soft bg-surface-hover px-2.5 py-1.5">
        <div className="text-[10px] uppercase tracking-[0.06em] text-tertiary">Task</div>
        <p className="text-pretty text-[12px] text-primary">{taskSummary}</p>
      </div>

      <dl className="flex flex-col gap-1.5">
        <ContractRow icon={Package} label="Expected artifact" value={expectedArtifact} />
        {deadline && <ContractRow icon={CalendarClock} label="Deadline" value={deadline} />}
        {proofRequirement && (
          <ContractRow icon={FileCheck} label="Proof" value={proofRequirement} />
        )}
      </dl>
    </article>
  );
}

function Party({ name, role, human }: { name: string; role?: string; human?: boolean }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      {!human && <AgentDot tone="blue" size="sm" />}
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-[12px] font-medium text-primary">{name}</span>
        {role && <span className="block truncate text-[10px] text-tertiary">{role}</span>}
      </span>
    </span>
  );
}

function ContractRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2 text-[11px]">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={1.8} />
      <span className="shrink-0 text-tertiary">{label}:</span>
      <span className="min-w-0 text-pretty tabular-nums text-secondary">{value}</span>
    </div>
  );
}
