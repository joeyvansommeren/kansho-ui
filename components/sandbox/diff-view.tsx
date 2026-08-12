"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type DiffLineKind = "added" | "removed" | "unchanged" | "hunk";

export interface DiffLine {
  kind: DiffLineKind;
  text: string;
  /** Original line number (before). Omit for added lines. */
  lineOld?: number;
  /** New line number (after). Omit for removed lines. */
  lineNew?: number;
}

export interface DiffFile {
  /** e.g. "src/auth/session.ts" */
  path: string;
  /** Summary shown next to the file path. */
  stat?: string;
  lines: DiffLine[];
}

export interface DiffViewProps {
  files: DiffFile[];
  /** When false, collapse each file block by default. */
  defaultOpen?: boolean;
  className?: string;
}

// Line tints bind alpha-encoded tokens (success-soft / danger-bg / badge-soft)
// — never opaque-token + opacity utility (design.md, ratified 2026-06-02).
const LINE_TONE: Record<DiffLineKind, string> = {
  added: "bg-success-soft text-primary",
  removed: "bg-danger-bg text-primary",
  unchanged: "text-secondary",
  hunk: "bg-badge-soft text-badge",
};

const GUTTER_TONE: Record<DiffLineKind, string> = {
  added: "text-success-strong",
  removed: "text-danger-strong",
  unchanged: "text-tertiary",
  hunk: "text-badge",
};

const GLYPH: Record<DiffLineKind, string> = {
  added: "+",
  removed: "−",
  unchanged: " ",
  hunk: "…",
};

function DiffFileBlock({ file, defaultOpen }: { file: DiffFile; defaultOpen: boolean }) {
  const [open, setOpen] = React.useState(defaultOpen);
  const panelId = React.useId();
  const added = file.lines.filter((l) => l.kind === "added").length;
  const removed = file.lines.filter((l) => l.kind === "removed").length;

  return (
    <div className="overflow-hidden rounded-xl border border-border-soft bg-surface">
      {/* file header */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        // Edge-to-edge header inside an overflow-hidden card: the spec ring
        // must run inset or the rounded corners clip it.
        className="flex w-full items-center gap-2 bg-surface-muted px-3 py-2 text-left font-mono text-[11px] outline-none transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/50"
      >
        <span className="flex-1 truncate text-secondary">{file.path}</span>
        {file.stat && (
          <span className="shrink-0 text-tertiary">{file.stat}</span>
        )}
        <span className="shrink-0 tabular-nums text-success-strong">+{added}</span>
        <span className="shrink-0 tabular-nums text-danger-strong">−{removed}</span>
        <span className="shrink-0 text-tertiary" aria-hidden="true">
          <ChevronRight
            className={cn(
              "h-3 w-3 transition-transform duration-200 ease-in-out-strong",
              open && "rotate-90",
            )}
            strokeWidth={2}
          />
        </span>
      </button>

      {open && (
        // Collapse unmounts the table, so the reveal is enter-only — a 4px
        // rise + fade; reduced motion neutralises it globally.
        <div id={panelId} className="animate-enter-up overflow-x-auto">
          <table className="w-full border-collapse font-mono text-[12px]">
            <tbody>
              {file.lines.map((line, i) => (
                <tr key={i} className={LINE_TONE[line.kind]}>
                  {/* old line number */}
                  <td
                    className={cn(
                      "w-10 select-none border-r border-border-soft px-2 text-right tabular-nums",
                      GUTTER_TONE[line.kind],
                    )}
                  >
                    {line.lineOld ?? ""}
                  </td>
                  {/* new line number */}
                  <td
                    className={cn(
                      "w-10 select-none border-r border-border-soft px-2 text-right tabular-nums",
                      GUTTER_TONE[line.kind],
                    )}
                  >
                    {line.lineNew ?? ""}
                  </td>
                  {/* glyph */}
                  <td
                    className={cn(
                      "w-6 select-none px-1.5 text-center",
                      GUTTER_TONE[line.kind],
                    )}
                  >
                    {GLYPH[line.kind]}
                  </td>
                  {/* content */}
                  <td className="whitespace-pre px-2 py-0">{line.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function DiffView({ files, defaultOpen = true, className }: DiffViewProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {files.map((f) => (
        <DiffFileBlock key={f.path} file={f} defaultOpen={defaultOpen} />
      ))}
    </div>
  );
}
