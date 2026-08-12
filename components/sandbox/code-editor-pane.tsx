"use client";

import * as React from "react";
import { Columns, FileCode2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { TabStrip, type SandboxTab } from "@/components/sandbox/tab-strip";

export interface EditorLine {
  /** Raw source for the line. */
  text: string;
  /** Whether the line is part of a recent agent edit. */
  agentEdit?: boolean;
  /** Whether the line is covered by a failing test. */
  failing?: boolean;
  /** Whether the line was matched by search. */
  matched?: boolean;
  /** Optional inline annotation rendered below the line. */
  annotation?: { kind: "info" | "warning" | "error" | "agent"; message: string };
}

export interface CodeEditorPaneProps {
  tabs: SandboxTab[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  onCloseTab?: (id: string) => void;
  onNewTab?: () => void;
  /** Source for the active tab. Rendering is purely visual — no editing. */
  lines: EditorLine[];
  language?: string;
  /** Optional path shown in the breadcrumb. */
  path?: string;
  /** Optional cursor location. */
  cursor?: { line: number; col: number };
  /** Diagnostics surfaced as a status line at the bottom. */
  status?: { ok: boolean; message: string };
  className?: string;
}

// Annotation fills bind alpha-encoded tokens (badge-soft / warning-bg /
// danger-bg / accent-soft) — never opaque-token + opacity utility
// (design.md, ratified 2026-06-02). The border-l colours stay: hairline
// accents, not tint fills.
const ANNOTATION_TONE = {
  info: "border-l-badge/60 bg-badge-soft text-secondary",
  warning: "border-l-warning-fg/60 bg-warning-bg text-warning-fg",
  error: "border-l-danger-strong/60 bg-danger-bg text-danger-strong",
  agent: "border-l-accent/60 bg-accent-soft text-accent",
} as const;

export function CodeEditorPane({
  tabs,
  activeTab,
  onSelectTab,
  onCloseTab,
  onNewTab,
  lines,
  language = "typescript",
  path,
  cursor,
  status,
  className,
}: CodeEditorPaneProps) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-border-soft bg-surface text-[12px]",
        className,
      )}
    >
      <TabStrip
        tabs={tabs}
        active={activeTab}
        onSelect={onSelectTab}
        onClose={onCloseTab}
        onNew={onNewTab}
      />
      {path && (
        <div className="flex items-center gap-1.5 border-b border-border-soft bg-surface-muted px-3 py-1 font-mono text-[10px] text-tertiary">
          <FileCode2 className="h-3 w-3" strokeWidth={1.8} />
          <span>{path}</span>
          {/* Language chip: pill geometry + 500 weight per design.md §12. */}
          <span className="ml-auto rounded-full bg-surface px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.06em] text-secondary">
            {language}
          </span>
        </div>
      )}
      <section
        role="tabpanel"
        id={`${activeTab}-panel`}
        aria-labelledby={`${activeTab}-tab`}
        tabIndex={0}
        aria-label="Code editor"
        className="flex-1 overflow-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <pre className="m-0 font-mono text-[12px]">
          <code>
            {lines.map((line, i) => {
              const lineNumber = i + 1;
              return (
                <React.Fragment key={i}>
                  <div
                    className={cn(
                      // w-max + min-w-full: long lines widen the row (and the
                      // scroller scrolls horizontally) instead of clipping at
                      // the pane edge; short rows still span the full width so
                      // their highlight backgrounds don't stop early.
                      "grid w-max min-w-full grid-cols-[44px_1fr] px-1.5",
                      // Line washes bind alpha-encoded tokens, never
                      // opaque-token + opacity utility (design.md 2026-06-02).
                      line.agentEdit && "bg-accent-soft",
                      line.failing && "bg-danger-bg",
                      line.matched && "bg-warning-bg",
                    )}
                  >
                    <span
                      className={cn(
                        "select-none border-r border-border-soft pr-2 text-right text-tertiary tabular-nums",
                        line.agentEdit && "text-accent",
                        line.failing && "text-danger-strong",
                      )}
                    >
                      {lineNumber}
                    </span>
                    <span className="whitespace-pre pl-3 text-primary">
                      {line.text.length === 0 ? " " : line.text}
                    </span>
                  </div>
                  {line.annotation && (
                    <div
                      className={cn(
                        "grid w-max min-w-full grid-cols-[44px_1fr] px-1.5",
                      )}
                    >
                      <span className="select-none border-r border-border-soft" />
                      <span
                        className={cn(
                          "ml-3 my-0.5 inline-flex items-center gap-1.5 border-l-2 px-2 py-0.5 font-sans text-[11px] leading-4",
                          ANNOTATION_TONE[line.annotation.kind],
                        )}
                      >
                        {line.annotation.message}
                      </span>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </code>
        </pre>
      </section>
      {(cursor || status) && (
        <footer className="flex items-center gap-3 border-t border-border-soft bg-surface-muted px-3 py-1 font-mono text-[10px] text-tertiary">
          <Columns className="h-3 w-3" strokeWidth={1.8} />
          {cursor && (
            <span className="tabular-nums">
              Ln {cursor.line}, Col {cursor.col}
            </span>
          )}
          <span className="ml-auto inline-flex items-center gap-1.5">
            {status && (
              <>
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    status.ok ? "bg-success-strong" : "bg-danger-strong",
                  )}
                />
                <span className={status.ok ? "text-secondary" : "text-danger-strong"}>
                  {status.message}
                </span>
              </>
            )}
          </span>
        </footer>
      )}
    </div>
  );
}
