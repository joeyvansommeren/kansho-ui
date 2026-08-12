"use client";

import * as React from "react";
import { Check, Copy, Terminal as TerminalIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type TerminalLineKind = "stdout" | "stderr" | "system" | "prompt" | "input";

export interface TerminalLine {
  kind: TerminalLineKind;
  text: string;
  /** When set, prefix the line with a timestamp (HH:MM:SS). */
  timestamp?: string;
}

export interface TerminalProps {
  /** Display title in the header bar. */
  title?: string;
  lines: TerminalLine[];
  /** When set, show an active prompt with this cwd. */
  prompt?: string;
  /** Current input value in the prompt row (decorative). */
  promptValue?: string;
  /** Max visible height before scrolling. */
  maxHeight?: string;
  className?: string;
}

const KIND_CLASS: Record<TerminalLineKind, string> = {
  stdout: "text-[var(--terminal-text)]",
  stderr: "text-[var(--terminal-danger)]",
  system: "text-[var(--terminal-muted)] italic",
  prompt: "text-[var(--terminal-accent)] font-semibold",
  input: "text-[var(--terminal-text)]",
};

export function Terminal({
  title = "Terminal",
  lines,
  prompt,
  promptValue = "",
  maxHeight = "320px",
  className,
}: TerminalProps) {
  const [copied, setCopied] = React.useState(false);
  const outputRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    // Scroll only the terminal's own output container — scrollIntoView would
    // also scroll the page itself, yanking the viewport down on load.
    const output = outputRef.current;
    if (output) output.scrollTop = output.scrollHeight;
  }, [lines]);

  function handleCopy() {
    const text = lines.map((l) => l.text).join("\n");
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-[var(--terminal-border)] bg-[var(--terminal-bg)] font-mono text-[12px] [--terminal-accent:var(--kit-terminal-accent)] [--terminal-bg:var(--kit-terminal-bg)] [--terminal-border:var(--kit-terminal-border)] [--terminal-danger:var(--kit-terminal-danger)] [--terminal-header:var(--kit-terminal-header)] [--terminal-hover:var(--kit-terminal-hover)] [--terminal-muted:var(--kit-terminal-muted)] [--terminal-subtle:var(--kit-terminal-subtle)] [--terminal-text:var(--kit-terminal-text)]",
        className,
      )}
    >
      {/* header */}
      <div className="flex items-center gap-2 border-b border-[var(--terminal-border)] bg-[var(--terminal-header)] px-3 py-1.5">
        <TerminalIcon className="h-3 w-3 text-[var(--terminal-muted)]" strokeWidth={1.8} />
        <span className="flex-1 text-[11px] text-[var(--terminal-muted)]">{title}</span>
        <span className="sr-only" aria-live="polite">
          {copied ? "Copied" : ""}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy output"
          // press-feedback already declares the colour transition set; the
          // before: pseudo-element widens the hit area of a visually small chip.
          className="press-feedback relative inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[10px] text-[var(--terminal-muted)] outline-none before:absolute before:-inset-1.5 hover:bg-[var(--terminal-hover)] hover:text-[var(--terminal-text)] focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <span className="relative inline-grid place-items-center h-3 w-3">
            <span className={cn("absolute inset-0 grid place-items-center icon-swap-state", copied ? "icon-swap-inactive" : "icon-swap-active")}>
              <Copy className="h-3 w-3" strokeWidth={1.8} />
            </span>
            <span className={cn("absolute inset-0 grid place-items-center icon-swap-state", copied ? "icon-swap-active" : "icon-swap-inactive")}>
              <Check className="h-3 w-3 text-success-strong" strokeWidth={2.4} />
            </span>
          </span>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      {/* output */}
      <div
        ref={outputRef}
        className="overflow-y-auto p-3"
        style={{ maxHeight }}
      >
        <pre className="m-0 whitespace-pre-wrap break-all leading-[18px]">
          {lines.map((line, i) => (
            <div key={i} className="flex gap-2">
              {line.timestamp && (
                <span className="shrink-0 select-none text-[10px] text-[var(--terminal-subtle)] tabular-nums">
                  {line.timestamp}
                </span>
              )}
              <span className={KIND_CLASS[line.kind]}>{line.text}</span>
            </div>
          ))}
          {prompt !== undefined && (
            <div className="mt-1 flex items-center gap-1">
              <span className="text-[var(--terminal-accent)]">{prompt}&nbsp;$</span>
              <span className="text-[var(--terminal-text)]">{promptValue}</span>
              <span className="inline-block h-[14px] w-[7px] animate-terminal-cursor bg-[var(--terminal-text)]/70" />
            </div>
          )}
        </pre>
      </div>
    </div>
  );
}
