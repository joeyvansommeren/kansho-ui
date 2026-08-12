import * as React from "react";
import {
  AlertCircle,
  Bot,
  ChevronRight,
  FlaskConical,
  Search,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { InteractiveContainer } from "@/components/ui/interactive-container";

export type RelevanceReason =
  | "agent-edit"
  | "failing-test"
  | "search-match"
  | "memory-reference"
  | "lint"
  | "review-comment";

export interface CodeRelevanceMention {
  /** File path the relevance refers to. */
  path: string;
  /** 1-indexed line number. */
  line: number;
  /** Optional inclusive end line. */
  endLine?: number;
  /** Short code snippet from the file. */
  snippet?: string;
}

export interface CodeRelevanceAnnotationProps {
  /** Why this code is relevant. */
  reason: RelevanceReason;
  /** One-line summary. */
  title: string;
  /** Optional longer reasoning — usually 1–2 sentences. */
  detail?: string;
  /** Who or what produced the annotation. */
  actor?: string;
  mentions: CodeRelevanceMention[];
  /** Optional click handler to jump to the file. */
  onJump?: (mention: CodeRelevanceMention) => void;
  className?: string;
}

const REASON_META: Record<
  RelevanceReason,
  {
    label: string;
    bg: string;
    fg: string;
    Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }
> = {
  // Chip tints bind alpha-encoded tokens (accent-soft / danger-soft /
  // badge-soft) — never opaque-token + opacity utility (design.md §12).
  "agent-edit": { label: "Agent edit", bg: "bg-accent-soft", fg: "text-accent", Icon: Bot },
  "failing-test": { label: "Failing test", bg: "bg-danger-soft", fg: "text-danger-strong", Icon: FlaskConical },
  "search-match": { label: "Search match", bg: "bg-warning-bg", fg: "text-warning-fg", Icon: Search },
  "memory-reference": { label: "Memory reference", bg: "bg-badge-soft", fg: "text-badge", Icon: Sparkles },
  lint: { label: "Lint", bg: "bg-warning-bg", fg: "text-warning-fg", Icon: AlertCircle },
  "review-comment": { label: "Review comment", bg: "bg-surface-muted", fg: "text-secondary", Icon: Sparkles },
};

export function CodeRelevanceAnnotation({
  reason,
  title,
  detail,
  actor,
  mentions,
  onJump,
  className,
}: CodeRelevanceAnnotationProps) {
  const meta = REASON_META[reason];
  const Icon = meta.Icon;
  return (
    <article
      className={cn(
        "flex flex-col gap-2 rounded-md border border-border-soft bg-surface p-2.5",
        className,
      )}
    >
      <header className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em]",
            meta.bg,
            meta.fg,
          )}
        >
          <Icon className="h-2.5 w-2.5" strokeWidth={2.4} />
          {meta.label}
        </span>
        <span className="truncate text-balance text-[12px] font-medium text-primary">{title}</span>
        {actor && (
          <span className="ml-auto font-mono text-[10px] text-tertiary">{actor}</span>
        )}
      </header>
      {detail && (
        <p className="text-pretty text-[11px] leading-4 text-secondary">{detail}</p>
      )}
      <ul className="flex flex-col gap-0.5">
        {mentions.map((m) => {
          const interactive = !!onJump;
          return (
            // Keyed by the mention's own identity (path + line range) so rows
            // stay stable when the mentions prop is filtered or reordered.
            <InteractiveContainer
              key={`${m.path}-${m.line}-${m.endLine ?? ""}`}
              onClick={interactive ? () => onJump!(m) : undefined}
              className={cn(
                "flex items-center gap-2 rounded-sm px-1.5 py-1 text-left font-mono text-[11px]",
                interactive && "transition-colors hover:bg-surface-hover",
              )}
            >
              <ChevronRight className="h-3 w-3 shrink-0 text-tertiary" strokeWidth={2} />
              <span className="truncate text-secondary">{m.path}</span>
              <span className="shrink-0 tabular-nums text-tertiary">
                :{m.line}
                {m.endLine && m.endLine !== m.line ? `–${m.endLine}` : ""}
              </span>
              {m.snippet && (
                <span className="ml-2 truncate text-tertiary">{m.snippet}</span>
              )}
            </InteractiveContainer>
          );
        })}
      </ul>
    </article>
  );
}
