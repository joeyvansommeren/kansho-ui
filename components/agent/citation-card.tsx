"use client";

import * as React from "react";
import { ArrowUpRight, Brain, Code2, FileText, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { UrlFavicon } from "@/components/agent/url-favicon";

export type CitationKind = "web" | "doc" | "code" | "memory";

export interface CitationCardProps {
  index?: number;
  title: string;
  source: string;
  url?: string;
  snippet?: string;
  retrievedAt?: string;
  kind?: CitationKind;
  className?: string;
}

const KIND_ICON: Record<CitationKind, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  web: Globe,
  doc: FileText,
  code: Code2,
  memory: Brain,
};

const KIND_LABEL: Record<CitationKind, string> = {
  web: "Web",
  doc: "Doc",
  code: "Code",
  memory: "Memory",
};

export function CitationCard({
  index,
  title,
  source,
  url,
  snippet,
  retrievedAt,
  kind = "web",
  className,
}: CitationCardProps) {
  const Icon = KIND_ICON[kind];
  const Outer = url ? "a" : "div";

  return (
    <Outer
      {...(url ? { href: url, target: "_blank", rel: "noreferrer" } : {})}
      className={cn(
        "group/citation flex max-w-[520px] flex-col gap-1.5 rounded-lg border border-border-soft bg-surface px-3 py-2.5 text-left transition-colors",
        url &&
          "outline-none hover:border-border-default hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50",
        className,
      )}
    >
      <div className="flex items-start gap-2">
        {typeof index === "number" && (
          <span className="mt-0.5 inline-grid h-4 w-4 shrink-0 place-items-center rounded-sm bg-surface-muted text-[10px] font-medium tabular-nums text-secondary">
            {index}
          </span>
        )}
        {kind === "web" ? (
          // Monogram from the source (or a globe) — no third-party favicon fetch.
          <UrlFavicon seed={source} />
        ) : (
          <span
            aria-hidden="true"
            className="grid h-4 w-4 shrink-0 place-items-center overflow-hidden rounded-sm bg-surface-muted"
          >
            <Icon className="h-3 w-3 text-icon-muted" strokeWidth={2} />
          </span>
        )}
        <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-primary">
          {title}
        </span>
        <span className="rounded-sm bg-surface-muted px-1 py-0.5 text-[9px] uppercase tracking-[0.06em] text-tertiary">
          {KIND_LABEL[kind]}
        </span>
        {url && (
          <ArrowUpRight
            className="h-3.5 w-3.5 shrink-0 text-tertiary transition-colors group-hover/citation:text-secondary"
            strokeWidth={2}
          />
        )}
      </div>
      {snippet && (
        <p className="line-clamp-3 text-pretty text-[11px] leading-4 text-secondary">
          {snippet}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-tertiary">
        <span className="min-w-0 break-all font-mono">{source}</span>
        {retrievedAt && (
          <span className="shrink-0 tabular-nums">· retrieved {retrievedAt}</span>
        )}
      </div>
    </Outer>
  );
}

export interface InlineCitationProps {
  index: number;
  title?: string;
  className?: string;
  onClick?: () => void;
}

/** Tiny inline numeric badge — drops into prose to mark a footnote-style reference. */
export function InlineCitation({
  index,
  title,
  className,
  onClick,
}: InlineCitationProps) {
  const label = title ? `Citation ${index}: ${title}` : `Citation ${index}`;
  const classes = cn(
    // §12 inline chip: align-middle (never baseline — the chip is taller than
    // the text) and it wraps as one unit. Fill binds the alpha-encoded
    // accent-soft; hover inverts to the §11 brand pairing (solid accent/white).
    "inline-flex h-4 min-w-4 items-center justify-center whitespace-nowrap rounded-sm bg-accent-soft px-1 align-middle text-[10px] font-medium tabular-nums leading-none text-accent-strong transition-colors",
    onClick &&
      "outline-none hover:bg-accent hover:text-white focus-visible:ring-2 focus-visible:ring-accent/50",
    className,
  );

  if (!onClick) {
    return (
      <span aria-label={label} className={classes}>
        {index}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={classes}
    >
      {index}
    </button>
  );
}
