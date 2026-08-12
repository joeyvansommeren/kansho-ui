"use client";

import * as React from "react";
import { Check, Copy, FileCode2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "@/components/ui/icon-button";

export type CodeLineKind = "context" | "add" | "remove";

export interface CodeLine {
  kind?: CodeLineKind;
  text: string;
}

export interface CodeBlockProps {
  code?: string;
  lines?: CodeLine[];
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
  highlightLines?: number[];
  maxHeight?: number;
  variant?: "default" | "chat";
  className?: string;
}

const LINE_TONE: Record<CodeLineKind, string> = {
  context: "",
  add: "bg-success-soft text-primary",
  remove: "bg-danger-soft text-secondary line-through decoration-danger-strong/40",
};

const LINE_GUTTER: Record<CodeLineKind, string> = {
  context: "text-tertiary",
  add: "text-success-strong",
  remove: "text-danger-strong",
};

const LINE_PREFIX: Record<CodeLineKind, string> = {
  context: " ",
  add: "+",
  remove: "−",
};

export function CodeBlock({
  code,
  lines,
  language,
  filename,
  showLineNumbers = false,
  highlightLines,
  maxHeight,
  variant = "default",
  className,
}: CodeBlockProps) {
  const resolvedLines: CodeLine[] = React.useMemo(() => {
    if (lines) return lines;
    if (code === undefined) return [];
    return code.split("\n").map((text) => ({ kind: "context" as const, text }));
  }, [code, lines]);

  const flatText = React.useMemo(
    () => resolvedLines.map((l) => l.text).join("\n"),
    [resolvedLines],
  );

  const [copied, setCopied] = React.useState(false);

  const onCopy = React.useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(flatText).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    });
  }, [flatText]);

  const highlights = React.useMemo(
    () => new Set(highlightLines ?? []),
    [highlightLines],
  );

  return (
    <div
      className={cn(
        "overflow-hidden border border-border-soft bg-surface text-primary",
        variant === "chat"
          ? "rounded-md text-[11px]"
          : "rounded-lg text-[12px]",
        className,
      )}
    >
      {(filename || language) && (
        <div
          className={cn(
            "flex items-center gap-2 border-b border-border-soft bg-surface-muted/50",
            variant === "chat" ? "px-2.5 py-1" : "px-3 py-1.5",
          )}
        >
          <FileCode2
            className={cn(
              "text-icon-muted",
              variant === "chat" ? "h-3 w-3" : "h-3.5 w-3.5",
            )}
            strokeWidth={2}
          />
          {filename && (
            <span className="truncate font-mono text-[11px] text-primary">
              {filename}
            </span>
          )}
          {language && (
            <span className="rounded-sm bg-surface px-1.5 py-0.5 text-[10px] uppercase tracking-[0.06em] text-tertiary">
              {language}
            </span>
          )}
          <div className="ml-auto">
            <span className="sr-only" aria-live="polite">
              {copied ? "Copied code to clipboard." : ""}
            </span>
            <IconButton
              aria-label={copied ? "Copied" : "Copy code"}
              onClick={onCopy}
              className={cn(
                "h-6 w-6",
                variant === "chat"
                  ? "[&_svg]:h-3 [&_svg]:w-3"
                  : "[&_svg]:h-3.5 [&_svg]:w-3.5",
              )}
            >
              <span className="relative inline-grid place-items-center h-full w-full">
                <span className={cn("absolute inset-0 grid place-items-center icon-swap-state", copied ? "icon-swap-inactive" : "icon-swap-active")}>
                  <Copy />
                </span>
                <span className={cn("absolute inset-0 grid place-items-center icon-swap-state", copied ? "icon-swap-active" : "icon-swap-inactive")}>
                  <Check />
                </span>
              </span>
            </IconButton>
          </div>
        </div>
      )}
      <section
        // Keyboard users need to scroll the code region with arrow keys when
        // long lines overflow horizontally or `maxHeight` clips vertically.
        // Without a tabIndex the scroll container is unreachable from the
        // keyboard.
        tabIndex={0}
        aria-label={filename ? `Code — ${filename}` : "Code"}
        className="overflow-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        style={maxHeight ? { maxHeight } : undefined}
      >
        <pre
          className={cn(
            "m-0 font-mono",
            variant === "chat" ? "text-[11px] leading-[17px]" : "text-[12px]",
          )}
        >
          <code>
            {resolvedLines.map((line, idx) => {
              const kind = line.kind ?? "context";
              const lineNumber = idx + 1;
              const isHighlighted = highlights.has(lineNumber);
              return (
                <div
                  key={idx}
                  className={cn(
                    "grid grid-cols-[auto_1fr]",
                    variant === "chat" ? "px-2.5" : "px-3",
                    LINE_TONE[kind],
                    isHighlighted && "bg-accent-soft",
                  )}
                >
                  {(showLineNumbers || kind !== "context") && (
                    <span
                      className={cn(
                        "select-none pr-3 text-right tabular-nums",
                        LINE_GUTTER[kind],
                      )}
                    >
                      {kind === "context"
                        ? showLineNumbers
                          ? lineNumber
                          : ""
                        : LINE_PREFIX[kind]}
                    </span>
                  )}
                  <span className="whitespace-pre">
                    {line.text.length === 0 ? " " : line.text}
                  </span>
                </div>
              );
            })}
          </code>
        </pre>
      </section>
    </div>
  );
}
