"use client";

import * as React from "react";
import {
  Ban,
  BookOpen,
  Brain,
  Check,
  Clock,
  FileText,
  KeyRound,
  Search,
  Shield,
  Square,
  UserCheck,
  Wrench,
} from "lucide-react";
import { SourcePill } from "@/components/agent/conversation-rich";
import { StatusGlyph, type GlyphStatus } from "@/components/agent/status-glyph";
import {
  Disclosure,
  DisclosureContent,
  DisclosureTrigger,
} from "@/components/ui/disclosure";
import { formatDurationShort } from "@/lib/format-duration";
import { cn } from "@/lib/utils";

export type ThinkingProcessStatus =
  | "idle"
  | "running"
  | "complete"
  | "blocked"
  | "error";

export type ThinkingProcessStepStatus =
  | "queued"
  | "running"
  | "paused"
  | "complete"
  | "blocked"
  | "error";

export type ThinkingProcessStepKind =
  | "planning"
  | "searching"
  | "reading"
  | "tool"
  | "memory"
  | "verification"
  | "blocked";

/** Why an active step cannot proceed. Drives the blocked-step copy + icon. */
export type ThinkingProcessBlockedReason =
  | "auth"
  | "timeout"
  | "rate-limit"
  | "policy"
  | "input-required";

export interface ThinkingProcessSource {
  title: string;
  domain: string;
  status?: ThinkingProcessStepStatus;
  /** Optional link — when present and the source is complete, renders a SourcePill. */
  url?: string;
}

export interface ThinkingProcessStep {
  id: string;
  title: string;
  kind?: ThinkingProcessStepKind;
  status?: ThinkingProcessStepStatus;
  detail?: string;
  meta?: string;
  /** Sanitized tool-call args summary, rendered in monospace. */
  args?: string;
  elapsed?: string;
  /** Structured reason for a blocked step. */
  blockedReason?: ThinkingProcessBlockedReason;
  sources?: ThinkingProcessSource[];
  /** Per-step cancel for an individually running/active step. */
  onStop?: () => void;
}

export interface ThinkingProcessProps {
  label?: string;
  /**
   * @deprecated Pass `durationMs` (number) instead — the "Thought for …"
   * grammar is formatted from a single helper. Still honoured when
   * `durationMs` is omitted.
   */
  durationLabel?: string;
  /** Elapsed reasoning time in milliseconds; rendered via formatDurationShort. */
  durationMs?: number;
  status?: ThinkingProcessStatus;
  summary?: React.ReactNode;
  steps?: ThinkingProcessStep[];
  defaultOpen?: boolean;
  /** "dashed" is the TraceBlock skin — a quieter dashed-border archived trace. */
  variant?: "default" | "compact" | "inspector" | "dashed";
  onStop?: () => void;
  className?: string;
}

const KIND_ICON = {
  planning: FileText,
  searching: Search,
  reading: BookOpen,
  tool: Wrench,
  memory: Brain,
  verification: Check,
  blocked: Ban,
} satisfies Record<ThinkingProcessStepKind, React.ComponentType<{ className?: string; strokeWidth?: number }>>;

const STATUS_COPY = {
  idle: "Queued",
  running: "Working",
  complete: "Reasoned",
  blocked: "Needs input",
  error: "Interrupted",
} satisfies Record<ThinkingProcessStatus, string>;

const STEP_STATUS_COPY = {
  queued: "Queued",
  running: "Running",
  paused: "Paused",
  complete: "Complete",
  blocked: "Blocked",
  error: "Error",
} satisfies Record<ThinkingProcessStepStatus, string>;

const BLOCKED_REASON = {
  auth: { label: "Authentication required", Icon: KeyRound },
  timeout: { label: "Timed out", Icon: Clock },
  "rate-limit": { label: "Rate limited", Icon: Clock },
  policy: { label: "Blocked by policy", Icon: Shield },
  "input-required": { label: "Waiting on your input", Icon: UserCheck },
} satisfies Record<
  ThinkingProcessBlockedReason,
  { label: string; Icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }
>;

/**
 * Small inline pill for naming a file or tool inside summary prose
 * (e.g. "checked <Pill>route.ts</Pill>"). Exported for docs/consumers.
 */
export function ThinkingInlinePill({
  children,
  kind = "file",
}: {
  children: React.ReactNode;
  kind?: "file" | "tool";
}) {
  const Icon = kind === "tool" ? Wrench : FileText;
  return (
    <span className="mx-0.5 inline-flex items-center gap-1 rounded-sm bg-surface-muted px-1.5 py-0.5 align-baseline text-[11px] font-medium text-secondary">
      <Icon className="h-3 w-3 text-tertiary" strokeWidth={1.8} />
      <span className="font-mono">{children}</span>
    </span>
  );
}

/** Step-status → shared glyph vocabulary. "queued" additionally pulses. */
const STEP_GLYPH: Record<ThinkingProcessStepStatus, GlyphStatus> = {
  queued: "pending",
  running: "running",
  paused: "paused",
  complete: "success",
  blocked: "blocked",
  error: "error",
};

/** Overall-status → shared glyph vocabulary for the disclosure header. */
const HEADER_GLYPH: Record<ThinkingProcessStatus, GlyphStatus> = {
  idle: "pending",
  running: "running",
  complete: "success",
  blocked: "blocked",
  error: "error",
};

function ThinkingStepRow({
  step,
  index,
  dense,
}: {
  step: ThinkingProcessStep;
  index: number;
  dense: boolean;
}) {
  const status = step.status ?? "complete";
  const kind = step.kind ?? "planning";
  const Icon = KIND_ICON[kind];
  const stepActive = status === "running" || status === "paused";
  const blocked = BLOCKED_REASON[step.blockedReason ?? "policy"];

  return (
    <div
      className="opacity-0 motion-safe:animate-[reasoning-row-in_320ms_cubic-bezier(0.22,1,0.36,1)_forwards]"
      // Stagger caps at ~6 rows (globals.css enter-up convention) so a long
      // process doesn't hold its last steps hostage for over a second.
      style={{ animationDelay: `${Math.min(index, 5) * 70}ms` }}
    >
      <div
        className={cn(
          "rounded-md border border-border-soft bg-surface",
          dense ? "px-2.5 py-2" : "px-3 py-2.5",
          status === "running" && "border-accent/30 bg-surface-hover",
          status === "blocked" && "border-warning-fg/25 bg-warning-bg/30",
          status === "error" && "border-danger-strong/25 bg-danger-soft",
        )}
      >
        <div className="flex min-w-0 items-start gap-2.5">
          <StatusGlyph
            status={STEP_GLYPH[status]}
            pulse={status === "queued"}
            size="md"
            label={`${step.title} ${STEP_STATUS_COPY[status].toLowerCase()}`}
          />
          <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-tertiary" strokeWidth={1.8} />
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <span className="min-w-0 truncate text-[12px] font-medium text-primary">
                {step.title}
              </span>
              {step.elapsed && (
                <span className="font-mono text-[11px] tabular-nums text-tertiary">
                  {step.elapsed}
                </span>
              )}
              {step.meta && (
                <span className="rounded-sm bg-surface-muted px-1.5 py-0.5 text-[11px] font-medium text-tertiary">
                  {step.meta}
                </span>
              )}
            </div>
            {step.args && (
              <p className="mt-1 truncate font-mono text-[11px] text-tertiary">
                {step.args}
              </p>
            )}
            {step.detail && (
              <p className="mt-1 text-pretty text-[12px] leading-[17px] text-secondary">
                {step.detail}
              </p>
            )}
            {status === "blocked" && step.blockedReason && (
              <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-sm bg-warning-bg/60 px-1.5 py-0.5 text-[11px] font-medium text-warning-fg">
                <blocked.Icon className="h-3 w-3" strokeWidth={2} />
                {blocked.label}
              </div>
            )}
          </div>

          {/* Per-step cancel — always visible (not hover-only) and keyboard reachable. */}
          {stepActive && step.onStop && (
            <button
              type="button"
              onClick={step.onStop}
              className="inline-flex h-6 shrink-0 items-center gap-1 rounded-sm border border-border-soft bg-surface px-1.5 text-[11px] font-medium text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <Square className="h-2.5 w-2.5" strokeWidth={2} />
              Stop
            </button>
          )}
        </div>

        {step.sources && step.sources.length > 0 && (
          <div className="mt-2.5 space-y-1.5 border-l border-border-soft pl-6">
            {step.sources.map((source, sourceIndex) => {
              const sourceStatus = source.status ?? "complete";
              return (
                <div
                  key={`${step.id}-${sourceIndex}-${source.domain}`}
                  className="flex min-w-0 items-center gap-2 text-[12px] leading-5 text-secondary"
                >
                  <StatusGlyph
                    status={STEP_GLYPH[sourceStatus]}
                    pulse={sourceStatus === "queued"}
                    size="md"
                    label={`${source.title} ${STEP_STATUS_COPY[sourceStatus].toLowerCase()}`}
                  />
                  {sourceStatus === "complete" && source.url ? (
                    <SourcePill
                      domain={source.domain}
                      label={source.title}
                      href={source.url}
                    />
                  ) : (
                    <>
                      <span className="min-w-0 truncate font-medium text-primary">
                        {source.title}
                      </span>
                      <span className="text-tertiary">/</span>
                      <span className="min-w-0 truncate text-tertiary">
                        {source.domain}
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function ThinkingProcess({
  label,
  durationLabel,
  durationMs,
  status = "running",
  summary,
  steps = [],
  defaultOpen = status === "running",
  variant = "default",
  onStop,
  className,
}: ThinkingProcessProps) {
  const dense = variant === "compact";
  const inspector = variant === "inspector";
  const dashed = variant === "dashed";
  const isActive = status === "running" || status === "idle";
  const title = label ?? STATUS_COPY[status];
  // Numeric durationMs wins; the string durationLabel is the deprecated fallback.
  const durationText =
    durationMs !== undefined ? formatDurationShort(durationMs) : durationLabel;
  // Standard skin reads "Reasoned in 2.3s" on completion; the dashed (TraceBlock)
  // skin uses the shared "· Thought for 2.3s" grammar at every status.
  const resolvedDuration =
    !dashed && status === "complete" && durationText ? ` in ${durationText}` : "";
  const thoughtFor = dashed && durationText ? ` · Thought for ${durationText}` : "";

  return (
    <Disclosure
      defaultOpen={defaultOpen}
      className={cn(
        "rounded-lg border border-border-soft bg-surface text-[13px] text-secondary",
        dense && "rounded-md border-transparent bg-transparent",
        inspector && "bg-canvas",
        dashed && "border-dashed border-border-default bg-surface/60",
        status === "blocked" && "border-warning-fg/35",
        status === "error" && "border-danger-strong/35",
        dashed && status === "error" && "border-danger-strong/45",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2",
          dense ? "px-0 py-1" : "px-3 py-2.5",
          inspector && "border-b border-border-soft bg-surface",
        )}
      >
        <DisclosureTrigger
          className="group flex min-w-0 flex-1 items-center gap-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          chevronClassName="group-hover:text-secondary"
        >
          <StatusGlyph
            status={HEADER_GLYPH[status]}
            pulse={status === "idle"}
            size="md"
            label={STATUS_COPY[status]}
          />
          <span className="min-w-0 truncate text-[12px] font-medium text-primary">
            {title}
            {resolvedDuration}
            {thoughtFor}
          </span>
          {!dashed && status === "running" && durationText && (
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-tertiary">
              {durationText}
            </span>
          )}
        </DisclosureTrigger>

        {isActive && onStop && (
          <button
            type="button"
            onClick={onStop}
            className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-border-soft bg-surface-hover px-2 text-[12px] font-medium text-primary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <Square className="h-3 w-3" strokeWidth={2} />
            Stop
          </button>
        )}
      </div>

      <DisclosureContent
        className={cn(
          dense ? "pt-2" : "border-t border-border-soft p-3",
          inspector && "bg-canvas",
        )}
      >
        {summary && (
          <div
            className={cn(
              "mb-3 rounded-md border border-border-soft bg-canvas px-3 py-2 text-pretty text-[12px] leading-[18px] text-secondary",
              status === "complete" && "text-tertiary",
              dense && "rounded-none border-0 bg-transparent px-0 pt-0",
              // Dashed (TraceBlock) skin renders its body — a <pre> or children —
              // plainly, without the inner summary card.
              dashed && "mb-0 rounded-none border-0 bg-transparent p-0",
            )}
          >
            {summary}
          </div>
        )}

        {steps.length > 0 && (
          <div className={cn("space-y-2", inspector && "space-y-2.5")}>
            {steps.map((step, index) => (
              <ThinkingStepRow
                key={step.id}
                step={step}
                index={index}
                dense={dense}
              />
            ))}
          </div>
        )}
      </DisclosureContent>
    </Disclosure>
  );
}
