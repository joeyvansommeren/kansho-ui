"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  Disclosure,
  DisclosureContent,
  DisclosureTrigger,
} from "@/components/ui/disclosure";
import { StatusGlyph } from "./status-glyph";
import { STATUS_LABEL } from "./status-meta";
import { ToolCallCard, type ToolCallCardProps } from "./tool-call-card";
import type { ToolStatus } from "./status-pill";
import { formatDurationShort } from "@/lib/format-duration";

export interface ToolCallGroupProps {
  /** The tools to roll up — each rendered as a `ToolCallCard` row when expanded. */
  tools: ToolCallCardProps[];
  defaultOpen?: boolean;
  /**
   * Fired when a tool row is clicked (alongside the row's own expand). Lets a
   * parent focus the tool elsewhere — e.g. in a runtime side panel.
   */
  onToolClick?: (tool: ToolCallCardProps, index: number) => void;
  /**
   * When set, an errored child row gets a "Retry tool" action. The group
   * forwards it per-row so a parent can re-run just the failed call.
   */
  onRetry?: (tool: ToolCallCardProps, index: number) => void;
  className?: string;
}

/**
 * Rolls up the group's status: running if any is still running, error if any
 * failed, otherwise success. Mirrors how the individual rows escalate, so the
 * rollup glyph never reads calmer than its worst child.
 */
function rollupStatus(tools: ToolCallCardProps[]): ToolStatus {
  if (tools.some((t) => t.status === "running")) return "running";
  if (tools.some((t) => t.status === "error")) return "error";
  return "success";
}

/**
 * Collapses N tool calls into one rollup line — "Ran 6 tools · 12.4s" led by
 * the shared StatusGlyph — expanding via the kit Disclosure into the existing
 * `ToolCallCard` row variants. Keeps a long agent turn's tool chatter to a
 * single quiet line until the operator asks for the detail.
 */
export function ToolCallGroup({
  tools,
  defaultOpen = false,
  onToolClick,
  onRetry,
  className,
}: ToolCallGroupProps) {
  const rolled = rollupStatus(tools);
  const totalMs = tools.reduce((sum, t) => sum + (t.durationMs ?? 0), 0);
  const count = tools.length;
  const summary =
    `Ran ${count} tool${count === 1 ? "" : "s"}` +
    (totalMs > 0 ? ` · ${formatDurationShort(totalMs)}` : "");

  return (
    <Disclosure
      defaultOpen={defaultOpen}
      className={cn("text-[12px] leading-[18px] text-secondary", className)}
    >
      <DisclosureTrigger
        className="flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left outline-none transition-colors duration-150 hover:bg-surface-hover focus-visible:bg-surface-hover"
        chevronClassName="duration-200 ease-in-out-strong"
      >
        {/* Leading rolled-up glyph so the group's worst state reads at a glance
            — running, failed, or done — matching the row idiom. */}
        <StatusGlyph status={rolled} size="sm" label={STATUS_LABEL[rolled]} />
        <span className="min-w-0 truncate font-medium text-primary">
          {summary}
        </span>
      </DisclosureTrigger>
      {/* Enter-only rise: rows unmount on collapse, so absence assertions stay
          valid and no exit choreography is needed. */}
      <DisclosureContent className="mt-1 flex animate-enter-up flex-col gap-0.5">
        {tools.map((tool, index) => {
          // Forward retry only to errored rows, so healthy calls stay actionless.
          const retry =
            onRetry && tool.status === "error"
              ? () => onRetry(tool, index)
              : tool.onRetry;
          const row = <ToolCallCard variant="row" {...tool} onRetry={retry} />;
          // Clicking a row toggles its own detail; when onToolClick is wired,
          // the click also bubbles here so a parent can react (focus the tool
          // in a side panel, etc.). Without it, behaviour is unchanged.
          return onToolClick ? (
            <div key={index} onClick={() => onToolClick(tool, index)}>
              {row}
            </div>
          ) : (
            <React.Fragment key={index}>{row}</React.Fragment>
          );
        })}
      </DisclosureContent>
    </Disclosure>
  );
}
