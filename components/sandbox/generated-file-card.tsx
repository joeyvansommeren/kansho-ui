import * as React from "react";
import { Diff, ExternalLink, File, FileCode2, FileText, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/agent/status-pill";
import type { ToolStatus } from "@/components/agent/status-pill";

export type GeneratedFileStatus =
  | "generating"
  | "ready"
  | "modified"
  | "failed"
  | "skipped";

export interface GeneratedFileCardProps {
  /** Display file name (with extension). */
  name: string;
  /** Relative path from project root. */
  path?: string;
  /** Human-readable size e.g. "4.2 KB". */
  size?: string;
  /** Line count delta e.g. "+48 lines". */
  delta?: string;
  status: GeneratedFileStatus;
  /** Short message — shown for failed/skipped. */
  message?: string;
  onOpen?: () => void;
  onDiff?: () => void;
  /** When set and the file failed to generate, a "Regenerate" action renders. */
  onRetry?: () => void;
  className?: string;
}

const STATUS_PILL_MAP: Record<
  GeneratedFileStatus,
  { label: string; status: ToolStatus }
> = {
  generating: { label: "Generating", status: "running" },
  ready: { label: "Ready", status: "success" },
  modified: { label: "Modified", status: "pending" },
  failed: { label: "Failed", status: "error" },
  skipped: { label: "Skipped", status: "skipped" },
};

const EXT_ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  ts: FileCode2, tsx: FileCode2, js: FileCode2, jsx: FileCode2,
  json: FileCode2, css: FileCode2, sql: FileCode2,
  md: FileText, txt: FileText,
};

export function GeneratedFileCard({
  name,
  path,
  size,
  delta,
  status,
  message,
  onOpen,
  onDiff,
  onRetry,
  className,
}: GeneratedFileCardProps) {
  const ext = name.split(".").pop() ?? "";
  const Icon = EXT_ICONS[ext] ?? File;
  const pill = STATUS_PILL_MAP[status];

  return (
    // The single-row layout keys off *container* width (not the viewport), so
    // the filename's 1fr track can't collapse to zero in a narrow rail — the
    // card stays stacked below ~384px and goes single-row only when it has room.
    <div className={cn("@container", className)}>
    <div
      className={cn(
        "grid grid-cols-[auto_1fr_auto] items-start gap-2 rounded-xl border border-border-soft bg-surface px-3 py-2.5 @sm:grid-cols-[auto_1fr_auto_auto_auto] @sm:items-center @sm:gap-3",
      )}
    >
      {/* icon */}
      <Icon className="h-4 w-4 shrink-0 text-tertiary" strokeWidth={1.8} />

      {/* name + path + message */}
      <div className="min-w-0">
        <p className="truncate text-[13px] font-medium text-primary">{name}</p>
        {path && (
          <p className="truncate break-all font-mono text-[10px] text-tertiary">{path}</p>
        )}
        {message && (
          <p className="break-words text-pretty text-[11px] text-secondary">{message}</p>
        )}
        {status === "failed" && onRetry && (
          // Recovery sits with the failure message: regenerate this one file.
          <button
            type="button"
            onClick={onRetry}
            className="mt-1 inline-flex items-center gap-1 rounded-sm text-[11px] font-medium text-accent-strong outline-none transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.8} />
            Regenerate
          </button>
        )}
      </div>

      {/* meta */}
      <div className="col-start-2 row-start-2 flex min-w-0 flex-wrap items-center gap-2 font-mono text-[11px] text-tertiary @sm:col-start-auto @sm:row-start-auto @sm:shrink-0 @sm:flex-nowrap">
        {delta && <span className="tabular-nums">{delta}</span>}
        {size && <span className="tabular-nums">{size}</span>}
      </div>

      {/* status */}
      <div className="justify-self-end @sm:justify-self-auto">
        <StatusPill status={pill.status} label={pill.label} />
      </div>

      {/* actions */}
      {(onDiff || onOpen) && (
        <div className="col-start-3 row-start-2 flex items-center justify-self-end gap-1 @sm:col-start-auto @sm:row-start-auto">
          {/* before:-inset-0.5 widens each 24px button's hit area up to —
              never past — the 4px gap between the two, so they never overlap. */}
          {onDiff && (
            <button
              type="button"
              onClick={onDiff}
              aria-label="Diff"
              className="press-feedback relative inline-grid h-6 w-6 place-items-center rounded-sm text-tertiary outline-none before:absolute before:-inset-0.5 hover:bg-surface-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <Diff className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          )}
          {onOpen && (
            <button
              type="button"
              onClick={onOpen}
              aria-label="Open file"
              className="press-feedback relative inline-grid h-6 w-6 place-items-center rounded-sm text-tertiary outline-none before:absolute before:-inset-0.5 hover:bg-surface-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          )}
        </div>
      )}
    </div>
    </div>
  );
}
