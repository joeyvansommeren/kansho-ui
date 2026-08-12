"use client";

import * as React from "react";
import { ArrowRight, Clock, RotateCcw, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { StatusPill, type ToolStatus } from "@/components/agent/status-pill";
import { CostChip } from "@/components/agent/cost-chip";
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/ui/disclosure";

export interface DelegationStep {
  id: string;
  /** Receiving agent or tool. */
  receiver: string;
  /** Short instruction the orchestrator sent. */
  instruction: string;
  status: ToolStatus;
  result?: string;
  tokens?: number;
  cost?: number;
  duration?: string;
}

export interface OrchestratorDelegationCardProps {
  id: string;
  orchestrator: { name: string; model?: string };
  /** One-line summary of the orchestrator's plan. */
  plan: string;
  /** Optional contract the orchestrator agreed to fulfil. */
  contract?: string;
  steps: DelegationStep[];
  /** When set, render the steps expanded by default. */
  defaultOpen?: boolean;
  /** When set, an errored step gets a "Retry" action to re-delegate it. */
  onRetryStep?: (id: string) => void;
  /** Mission attribution. */
  mission?: { id: string; label: string };
  tokens?: number;
  cost?: number;
  startedAt?: string;
  className?: string;
}

export function OrchestratorDelegationCard({
  id,
  orchestrator,
  plan,
  contract,
  steps,
  defaultOpen = true,
  onRetryStep,
  mission,
  tokens,
  cost,
  startedAt,
  className,
}: OrchestratorDelegationCardProps) {
  const done = steps.filter((s) => s.status === "success" || s.status === "skipped").length;
  return (
    <article
      className={cn(
        "flex flex-col gap-3 overflow-hidden rounded-xl border border-border-soft bg-surface p-3",
        className,
      )}
    >
      <header className="flex flex-wrap items-center gap-2">
        <ShieldCheck className="h-3.5 w-3.5 text-accent" strokeWidth={1.8} />
        <span className="text-balance text-[12px] font-semibold text-primary">Orchestrator delegation</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
          {id}
        </span>
        {mission && (
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
            · {mission.id}
          </span>
        )}
        {startedAt && (
          <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-tertiary">
            <Clock className="h-3 w-3" strokeWidth={1.8} />
            {startedAt}
          </span>
        )}
      </header>

      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <AgentDot tone="blue" size="md" className="translate-y-[-1px]" />
            <span className="text-[12px] font-medium text-primary">{orchestrator.name}</span>
            {orchestrator.model && (
              <span className="font-mono text-[10px] text-tertiary">{orchestrator.model}</span>
            )}
          </div>
          <p className="mt-0.5 text-pretty text-[13px] text-primary">{plan}</p>
          {contract && (
            <p className="mt-1 rounded-md border border-border-soft bg-surface-hover px-2 py-1.5 text-[11px] leading-4 text-secondary">
              <span className="block text-[10px] uppercase tracking-[0.06em] text-tertiary">Contract</span>
              <span className="text-pretty">{contract}</span>
            </p>
          )}
        </div>
      </div>

      <Disclosure defaultOpen={defaultOpen}>
        <DisclosureTrigger
          className="flex items-center gap-1.5 self-start rounded-md text-[11px] font-medium text-secondary transition-colors duration-150 hover:text-primary"
          chevronClassName="duration-200 ease-in-out-strong"
        >
          <span>Delegation chain</span>
          <span className="tabular-nums text-tertiary">· {done}/{steps.length} settled</span>
        </DisclosureTrigger>
        {/* Content unmounts on close, so the entrance is enter-only. */}
        <DisclosureContent className="animate-enter-up mt-1">
          <ol className="flex flex-col gap-1.5 rounded-md border border-border-soft bg-surface-hover p-2">
          {steps.map((s, i) => (
            <li
              key={s.id}
              className="flex items-start gap-2 rounded-md bg-surface px-2 py-1.5"
            >
              <span className="mt-0.5 inline-grid h-5 w-5 shrink-0 place-items-center rounded-full bg-surface-muted text-[10px] font-mono tabular-nums text-tertiary">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <ArrowRight className="h-3 w-3 shrink-0 text-tertiary" strokeWidth={2} />
                  <span className="font-mono text-[11px] text-primary">{s.receiver}</span>
                  <StatusPill status={s.status} />
                </div>
                <p className="mt-0.5 text-pretty text-[11px] leading-4 text-secondary">{s.instruction}</p>
                {s.result && (
                  <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-tertiary">
                    → {s.result}
                  </p>
                )}
                {s.status === "error" && onRetryStep && (
                  // A failed delegation can be re-sent to the same receiver.
                  <button
                    type="button"
                    onClick={() => onRetryStep(s.id)}
                    className="mt-1 inline-flex items-center gap-1 rounded-sm text-[11px] font-medium text-accent-strong outline-none transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-accent/50"
                  >
                    <RotateCcw className="h-3 w-3" strokeWidth={1.8} />
                    Retry
                  </button>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-0.5 text-[10px] text-tertiary">
                {s.duration && <span className="tabular-nums">{s.duration}</span>}
                {(s.tokens || s.cost) && (
                  <CostChip tokens={s.tokens} cost={s.cost} />
                )}
              </div>
            </li>
          ))}
          </ol>
        </DisclosureContent>
      </Disclosure>

      <footer className="flex items-center justify-end gap-2 border-t border-border-soft pt-2 text-[10px] text-tertiary">
        {(tokens || cost) && <CostChip tokens={tokens} cost={cost} />}
      </footer>
    </article>
  );
}
