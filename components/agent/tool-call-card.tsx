"use client";

import * as React from "react";
import { RotateCcw, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill, type ToolStatus } from "./status-pill";
import { StatusGlyph } from "./status-glyph";
import { STATUS_LABEL } from "./status-meta";
import { CostChip } from "./cost-chip";
import { formatDurationShort } from "@/lib/format-duration";
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/ui/disclosure";

export interface ToolCallCardProps {
  toolName: string;
  status: ToolStatus;
  durationMs?: number;
  tokens?: number;
  cost?: number;
  input?: Record<string, unknown> | string;
  output?: Record<string, unknown> | string;
  scope?: string;
  /** Short summary shown after the tool name in the row variant, e.g. "2 read". */
  summary?: string;
  /** "card" (default) shows the full card; "row" shows a collapsed single line. */
  variant?: "card" | "row";
  defaultOpen?: boolean;
  /** When set and the call errored, a "Retry tool" action renders beside the error output. */
  onRetry?: () => void;
  className?: string;
}

const PREVIEW_CHAR_LIMIT = 6000;

function stringify(value: unknown) {
  if (typeof value === "string") return value;
  return JSON.stringify(value, null, 2);
}

export function ToolCallCard({
  toolName,
  status,
  durationMs,
  tokens,
  cost,
  input,
  output,
  scope,
  summary,
  variant = "card",
  defaultOpen = false,
  onRetry,
  className,
}: ToolCallCardProps) {
  // Recovery lives inside the error block: a failed call can be re-run in place.
  const showRetry = status === "error" && !!onRetry;
  const hasBody = input !== undefined || output !== undefined || showRetry;
  const body = hasBody ? (
    <>
      {input !== undefined && <Block label="Input" body={stringify(input)} />}
      {output !== undefined && (
        <Block
          label={status === "error" ? "Error" : "Output"}
          body={stringify(output)}
          tone={status === "error" ? "danger" : undefined}
        />
      )}
      {showRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1 rounded-sm text-[12px] font-medium text-accent-strong outline-none transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} />
          Retry tool
        </button>
      )}
    </>
  ) : null;

  if (variant === "row") {
    return (
      <Disclosure
        defaultOpen={defaultOpen}
        className={cn("text-[12px] leading-[18px] text-secondary", className)}
      >
        <DisclosureTrigger
          hideChevron={!body}
          className="flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left outline-none transition-colors duration-150 hover:bg-surface-hover focus-visible:bg-surface-hover"
          chevronClassName="duration-200 ease-in-out-strong"
        >
          {/* Leading status glyph so a running row reads distinctly from a done
              one — not error-only, per the shared glyph vocabulary. */}
          <StatusGlyph status={status} size="sm" label={STATUS_LABEL[status]} />
          <span className="min-w-0 truncate">
            <span className="font-mono font-medium text-primary">{toolName}</span>
            {summary && <span className="text-tertiary"> · {summary}</span>}
          </span>
          <span className="ml-auto flex items-center gap-2 text-[11px] text-tertiary tabular-nums">
            {status === "error" && <StatusPill status={status} />}
            {durationMs !== undefined && <span>{formatDurationShort(durationMs)}</span>}
          </span>
        </DisclosureTrigger>
        {body && (
          // Enter-only rise: content unmounts on collapse, so absence
          // assertions stay valid and no exit choreography is needed.
          <DisclosureContent className="mt-1 animate-enter-up rounded-md border border-border-soft px-3 py-3">
            {body}
          </DisclosureContent>
        )}
      </Disclosure>
    );
  }

  return (
    <Disclosure
      defaultOpen={defaultOpen}
      className={cn(
        "overflow-hidden rounded-lg bg-surface text-[12px] leading-[18px] text-secondary shadow-card",
        className,
      )}
    >
      <DisclosureTrigger
        className="flex w-full items-center gap-2.5 rounded-t-[inherit] px-3 py-2 text-left outline-none transition-colors duration-150 hover:bg-surface-hover focus-visible:bg-surface-hover"
        chevronClassName="duration-200 ease-in-out-strong"
      >
        <Terminal
          className="h-3.5 w-3.5 shrink-0 text-icon-muted"
          strokeWidth={1.8}
        />
        <span className="truncate font-mono text-[12px] font-medium text-primary">
          {toolName}
        </span>
        <StatusPill status={status} />
        <span className="ml-auto flex items-center gap-2 text-[11px] text-tertiary tabular-nums">
          {scope && (
            <span className="rounded-sm bg-surface-muted px-1.5 py-0.5 text-[10px] uppercase tracking-[0.04em] text-tertiary">
              {scope}
            </span>
          )}
          {(typeof tokens === "number" || typeof cost === "number") && (
            <CostChip tokens={tokens} cost={cost} />
          )}
          <span>{formatDurationShort(durationMs)}</span>
        </span>
      </DisclosureTrigger>
      {body && (
        // Enter-only rise — same rationale as the row variant above.
        <DisclosureContent className="animate-enter-up border-t border-border-soft px-3 py-3">
          {body}
        </DisclosureContent>
      )}
    </Disclosure>
  );
}

function Block({
  label,
  body,
  tone,
}: {
  label: string;
  body: string;
  tone?: "danger";
}) {
  const [expanded, setExpanded] = React.useState(false);
  const shouldTruncate = body.length > PREVIEW_CHAR_LIMIT;
  const displayBody = shouldTruncate && !expanded ? `${body.slice(0, PREVIEW_CHAR_LIMIT)}\n…` : body;

  return (
    <div className="mb-2 last:mb-0">
      <div className="mb-1 flex items-center justify-between gap-2">
        <div className="text-[10px] uppercase tracking-[0.06em] text-tertiary">
          {label}
        </div>
        {shouldTruncate && (
          <button
            type="button"
            onClick={() => setExpanded((current) => !current)}
            className="rounded-sm text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary underline-offset-2 outline-none transition-colors hover:text-secondary hover:underline focus-visible:ring-2 focus-visible:ring-accent/50"
            aria-expanded={expanded}
          >
            {expanded ? "Show less" : "Show more"}
          </button>
        )}
      </div>
      <pre
        className={cn(
          "max-h-48 overflow-auto rounded-md bg-surface-muted/50 p-2.5 font-mono text-[11px] leading-[16px]",
          tone === "danger" ? "text-danger-strong" : "text-secondary",
        )}
      >
        {displayBody}
      </pre>
    </div>
  );
}
