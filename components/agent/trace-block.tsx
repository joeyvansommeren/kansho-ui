"use client";

import * as React from "react";
import {
  ThinkingProcess,
  type ThinkingProcessStatus,
} from "@/components/agent/thinking-process";

export interface TraceBlockProps {
  thoughtForMs: number;
  body?: string;
  children?: React.ReactNode;
  defaultOpen?: boolean;
  status?: "thinking" | "complete" | "error";
  label?: string;
  className?: string;
}

/** TraceBlock's local status vocabulary → the shared ThinkingProcess one. */
const TRACE_STATUS: Record<
  NonNullable<TraceBlockProps["status"]>,
  ThinkingProcessStatus
> = {
  thinking: "running",
  complete: "complete",
  error: "error",
};

/**
 * The quieter, dashed-border archived reasoning trace. Now a thin skin over
 * ThinkingProcess (`variant="dashed"`), so its status glyph and "Thought for …"
 * duration grammar are identical to the rest of the reasoning family. The
 * dashed border is its only distinct chrome.
 */
export function TraceBlock({
  thoughtForMs,
  body,
  children,
  defaultOpen = false,
  status = "complete",
  label,
  className,
}: TraceBlockProps) {
  return (
    <ThinkingProcess
      variant="dashed"
      status={TRACE_STATUS[status]}
      durationMs={thoughtForMs}
      label={label ?? "Reasoning stream"}
      defaultOpen={defaultOpen}
      className={className}
      summary={
        children ?? (
          <pre className="font-mono text-[11px] leading-[18px] whitespace-pre-wrap text-secondary">
            {body}
          </pre>
        )
      }
    />
  );
}
