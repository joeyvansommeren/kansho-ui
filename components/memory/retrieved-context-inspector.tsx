import * as React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/agent/status-pill";
import { Tag } from "@/components/ui/tag";
import {
  MEMORY_OP_META,
  MEMORY_SCOPE_META,
  type MemoryOp,
  type MemoryScope,
} from "./memory-types";

export interface RetrievedItem {
  id: string;
  fact: string;
  scope: MemoryScope;
  /** retrieved or ignored — was it actually used for the answer? */
  op: Extract<MemoryOp, "retrieved" | "ignored">;
  /** 0..1 relevance score from the retriever. */
  relevance: number;
  /** Token cost this memory added to the prompt. */
  tokens: number;
}

export interface RetrievedContextInspectorProps {
  /** The query / question that triggered retrieval. */
  query: string;
  items: RetrievedItem[];
  className?: string;
}

export function RetrievedContextInspector({
  query,
  items,
  className,
}: RetrievedContextInspectorProps) {
  const usedTokens = items
    .filter((i) => i.op === "retrieved")
    .reduce((sum, i) => sum + i.tokens, 0);

  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl bg-surface shadow-card",
        className,
      )}
    >
      <header className="flex flex-col gap-1.5 border-b border-border-soft px-3 py-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary">
          <Search className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
          Retrieved for this answer
        </div>
        <p className="text-pretty text-[12px] italic text-secondary">&ldquo;{query}&rdquo;</p>
        <p className="text-[11px] text-tertiary tabular-nums">
          {items.filter((i) => i.op === "retrieved").length} used · {usedTokens.toLocaleString()} tokens added to prompt
        </p>
      </header>
      <ul className="divide-y divide-border-soft">
        {items.map((i) => {
          const scope = MEMORY_SCOPE_META[i.scope];
          const dimmed = i.op === "ignored";
          return (
            <li
              key={i.id}
              className={cn(
                "flex flex-col gap-1.5 px-3 py-2.5",
                dimmed && "opacity-60",
              )}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <StatusPill
                  status={MEMORY_OP_META[i.op].pill}
                  label={MEMORY_OP_META[i.op].label}
                />
                <Tag tone={scope.tone}>{scope.label}</Tag>
                <span className="ml-auto flex items-center gap-2 text-[10px] tabular-nums text-tertiary">
                  <span>rel {Math.round(i.relevance * 100)}%</span>
                  <span aria-hidden>·</span>
                  <span>{i.tokens.toLocaleString()} tok</span>
                </span>
              </div>
              <p className="text-pretty text-[12px] leading-[17px] text-primary">{i.fact}</p>
              <div
                className="h-1 overflow-hidden rounded-full bg-surface-muted"
                role="presentation"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-150",
                    dimmed ? "bg-tertiary" : "bg-accent",
                  )}
                  style={{ width: `${Math.round(i.relevance * 100)}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
