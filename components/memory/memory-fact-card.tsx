import * as React from "react";
import { Clock, FileText, RotateCcw, Trash2, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/agent/status-pill";
import { Tag } from "@/components/ui/tag";
import { InlineConfirmButton } from "@/components/ui/inline-confirm-button";
import { Time } from "@/components/ui/time";
import {
  MEMORY_SCOPE_META,
  MEMORY_STATE_META,
  confidenceTone,
  formatConfidence,
  type MemoryScope,
  type MemoryState,
} from "./memory-types";

export interface MemoryFact {
  id: string;
  fact: string;
  scope: MemoryScope;
  state: MemoryState;
  owner: string;
  /** 0..1 */
  confidence: number;
  /** Where the fact came from — message, file, tool call, approval. */
  source: string;
  /** Machine-parseable values (ISO/epoch/Date) tick live; freeform display
   * strings render untouched. */
  createdAt: string | number | Date;
  lastUsedAt?: string;
  /** Decay or expiry hint, e.g. "expires in 6d" or "decays slowly". */
  expiry?: string;
  /** Whether the fact can be rolled back / deleted by the user. */
  reversible?: boolean;
}

export interface MemoryFactCardProps {
  fact: MemoryFact;
  onRollback?: (id: string) => void;
  onDelete?: (id: string) => void;
  className?: string;
}

function Meta({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] tabular-nums text-tertiary">
      <Icon className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
      <span className="sr-only">{label}: </span>
      {value}
    </span>
  );
}

export function MemoryFactCard({
  fact,
  onRollback,
  onDelete,
  className,
}: MemoryFactCardProps) {
  const scope = MEMORY_SCOPE_META[fact.scope];
  return (
    <article
      className={cn(
        "flex flex-col gap-2.5 rounded-xl bg-surface p-3.5 shadow-card",
        className,
      )}
    >
      <header className="flex flex-wrap items-center gap-1.5">
        <StatusPill
          status={MEMORY_STATE_META[fact.state].pill}
          label={MEMORY_STATE_META[fact.state].label}
        />
        <Tag tone={scope.tone}>{scope.label}</Tag>
        <Tag tone={confidenceTone(fact.confidence)}>
          {formatConfidence(fact.confidence)} conf
        </Tag>
        {fact.reversible === false && (
          <span className="ml-auto text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary">
            irreversible
          </span>
        )}
      </header>

      <p className="text-pretty text-[13px] leading-[18px] text-primary">{fact.fact}</p>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Meta icon={User} label="Owner" value={fact.owner} />
        <Meta icon={FileText} label="Source" value={fact.source} />
        <Meta icon={Clock} label="Created" value={<Time value={fact.createdAt} />} />
        {fact.lastUsedAt && (
          <Meta icon={Clock} label="Last used" value={`used ${fact.lastUsedAt}`} />
        )}
        {fact.expiry && (
          <span className="text-[11px] text-tertiary">· {fact.expiry}</span>
        )}
      </div>

      {(onRollback || onDelete) && (
        <footer className="flex items-center justify-end gap-1 border-t border-border-soft pt-2">
          {onRollback && (
            <button
              type="button"
              onClick={() => onRollback(fact.id)}
              disabled={fact.reversible === false}
              className="press-feedback relative inline-flex items-center gap-1 rounded-md pl-1 pr-1.5 py-1 text-[11px] text-secondary outline-none before:absolute before:-inset-x-0.5 before:-inset-y-1.5 before:content-[''] hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
              Roll back
            </button>
          )}
          {onDelete && (
            <InlineConfirmButton
              onConfirm={() => onDelete(fact.id)}
              disabled={fact.reversible === false}
              className="press-feedback focus-visible:ring-danger-strong/20"
              confirmLabel="Confirm delete?"
              idleLabel={
                <>
                  <Trash2 className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                  Delete
                </>
              }
            />
          )}
        </footer>
      )}
    </article>
  );
}
