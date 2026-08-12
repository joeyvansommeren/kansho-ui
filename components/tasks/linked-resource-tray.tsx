import * as React from "react";
import {
  Brain,
  FileText,
  GitBranch,
  Globe,
  MonitorPlay,
  TerminalSquare,
  Ticket,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type LinkedResourceKind =
  | "file"
  | "tool"
  | "memory"
  | "url"
  | "branch"
  | "ticket"
  | "terminal"
  | "browser";

const KIND_ICON: Record<LinkedResourceKind, LucideIcon> = {
  file: FileText,
  tool: Wrench,
  memory: Brain,
  url: Globe,
  branch: GitBranch,
  ticket: Ticket,
  terminal: TerminalSquare,
  browser: MonitorPlay,
};

export interface LinkedResource {
  id: string;
  kind: LinkedResourceKind;
  label: string;
  /** Optional trailing detail, e.g. a count or status word. */
  meta?: string;
  onClick?: () => void;
}

export interface LinkedResourceTrayProps {
  title?: string;
  resources: LinkedResource[];
  className?: string;
}

/**
 * A compact tray of everything a task is wired to — files, tools, memory,
 * URLs, branches, tickets, terminals, browser sessions. Each chip is a
 * monochrome glyph + label so the row stays quiet under a busy task card.
 */
export function LinkedResourceTray({
  title = "Linked",
  resources,
  className,
}: LinkedResourceTrayProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary">
        {title}
      </span>
      <div className="flex flex-wrap gap-1.5">
        {resources.map((r) => {
          const Icon = KIND_ICON[r.kind];
          const base =
            "inline-flex max-w-[220px] items-center gap-1.5 rounded-md border border-border-soft bg-surface px-2 py-1 text-[11px] text-secondary";
          const inner = (
            <>
              {/* §12 icon tile — the glyph sits in a small rounded-sm tile,
                  never edge-to-edge against the chip border. */}
              <span className="grid h-4 w-4 shrink-0 place-items-center rounded-sm bg-surface-muted text-tertiary">
                <Icon className="h-3 w-3" strokeWidth={1.8} />
              </span>
              <span className="truncate font-medium text-primary">{r.label}</span>
              {r.meta && (
                <span className="shrink-0 font-mono text-[10px] tabular-nums text-tertiary">
                  {r.meta}
                </span>
              )}
            </>
          );
          // Display-only resources render as a <span>, not a disabled <button>
          // (a disabled button is a false role for non-actionable content).
          if (!r.onClick) {
            return (
              <span key={r.id} className={base}>
                {inner}
              </span>
            );
          }
          return (
            <button
              key={r.id}
              type="button"
              onClick={r.onClick}
              className={cn(
                base,
                "outline-none transition-colors hover:border-border-default hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50",
              )}
            >
              {inner}
            </button>
          );
        })}
      </div>
    </div>
  );
}
