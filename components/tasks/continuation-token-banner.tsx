import * as React from "react";
import { Copy, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "@/components/ui/icon-button";
import { StatusPill } from "@/components/agent/status-pill";
import type { StatusType } from "@/components/agent/status-types";

/** Connection posture of a continuation token's stream — orthogonal to TaskState (what the task itself is doing). */
export type ContinuationState =
  | "polling"
  | "reconnecting"
  | "interrupted"
  | "resumed";

interface ContinuationMeta {
  label: string;
  /** Maps to the shared StatusPill tone vocabulary, in step with TASK_META. */
  pill: StatusType;
}

const CONTINUATION_META: Record<ContinuationState, ContinuationMeta> = {
  polling: { label: "Polling for updates", pill: "running" },
  reconnecting: { label: "Reconnecting to stream", pill: "running" },
  interrupted: { label: "Stream interrupted", pill: "paused" },
  resumed: { label: "Stream resumed", pill: "success" },
};

export interface ContinuationTokenBannerProps {
  state: ContinuationState;
  /** The opaque continuation / poll token to display and copy. */
  token: string;
  /** Optional human note, e.g. "Next poll in 4s". */
  detail?: string;
  /** Reconnect / resume the live stream. */
  onReconnect?: () => void;
  /** Copy the continuation token. */
  onCopyToken?: () => void;
  className?: string;
}

/**
 * Background / long-running tasks can outlive their stream. This banner
 * surfaces the continuation token and the current connection posture
 * (polling, reconnecting, interrupted, resumed) with a clear reconnect
 * affordance — the A2A / Microsoft Agent Framework background-response pattern.
 */
export function ContinuationTokenBanner({
  state,
  token,
  detail,
  onReconnect,
  onCopyToken,
  className,
}: ContinuationTokenBannerProps) {
  const meta = CONTINUATION_META[state];
  const showReconnect =
    onReconnect && (state === "interrupted" || state === "reconnecting");

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-border-soft bg-surface px-3 py-2.5",
        className,
      )}
    >
      {/* Keyed on state so posture changes re-mount as a subtle ≤200ms
          fade — a content swap, not a layout jump. Collapses under
          prefers-reduced-motion. */}
      <div
        key={state}
        role="status"
        // Interrupted is an urgent, action-needed change; everything else is a
        // routine posture update, so it waits for a pause in the reader.
        aria-live={state === "interrupted" ? "assertive" : "polite"}
        className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 animate-in fade-in duration-200 ease-swap motion-reduce:animate-none"
      >
        <StatusPill status={meta.pill} label={meta.label} />
        {detail && (
          <span className="text-[11px] tabular-nums text-secondary">{detail}</span>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <code className="max-w-[180px] truncate rounded-sm bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-secondary">
          {token}
        </code>
        {onCopyToken && (
          <IconButton
            aria-label="Copy continuation token"
            onClick={onCopyToken}
            className="relative h-6 w-6 rounded-sm press-feedback before:absolute before:-inset-x-1 before:-inset-y-2 before:content-[''] [&_svg]:h-3.5 [&_svg]:w-3.5"
          >
            <Copy strokeWidth={1.8} />
          </IconButton>
        )}
        {showReconnect && (
          <button
            type="button"
            onClick={onReconnect}
            className="relative inline-flex h-7 items-center gap-1 rounded-sm border border-border-soft bg-surface px-2 text-[11px] font-medium text-primary outline-none press-feedback before:absolute before:-inset-x-0.5 before:-inset-y-1.5 before:content-[''] hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <RefreshCw className="h-3 w-3" strokeWidth={2} />
            Reconnect
          </button>
        )}
      </div>
    </div>
  );
}
