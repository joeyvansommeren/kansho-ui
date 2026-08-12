import * as React from "react";
import { Inbox, RotateCcw, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { Terminal, type TerminalLine } from "@/components/sandbox/terminal";
import { EmptyState } from "@/components/shell/empty-state";
import { RuntimeSection } from "./runtime-section";

export interface RuntimeTerminalPanelProps {
  lines?: TerminalLine[];
  /** When set, the prompt row is shown with this cwd. */
  prompt?: string;
  /** Recent commands, newest last. */
  history?: string[];
  /**
   * A command is in flight. Running selects Stop when onStop is supplied;
   * otherwise idle selects Retry when onRetry is supplied. Without the
   * matching callback, no action is rendered.
   */
  running?: boolean;
  onStop?: () => void;
  onRetry?: () => void;
  className?: string;
}

/**
 * `Terminal` tab content: shell output (via the sandbox Terminal), recent
 * command history, and stop/retry controls.
 */
export function RuntimeTerminalPanel({
  lines,
  prompt,
  history,
  running = false,
  onStop,
  onRetry,
  className,
}: RuntimeTerminalPanelProps) {
  if (!lines?.length && !history?.length) {
    return (
      <EmptyState
        icon={Inbox}
        title="No terminal output"
        description="Shell commands run by the agent will stream here."
        density="panel"
        className="h-full justify-center"
      />
    );
  }

  const action = running ? onStop : onRetry;

  return (
    <div className={cn("flex flex-col gap-3 p-3", className)}>
      {action && (
        <div className="flex items-center justify-end gap-1.5">
        {/* One push-button whose glyph cross-fades between stop and retry —
            the sanctioned icon state-swap (§16), with press-feedback (§16
            button exception) and the spec focus ring. */}
        <button
          type="button"
          onClick={action}
          className="press-feedback inline-flex h-7 items-center gap-1.5 rounded-md border border-border-soft bg-surface pl-2 pr-2.5 text-[11px] font-medium text-secondary outline-none hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <span className="relative inline-grid h-3 w-3 place-items-center">
            <Square
              aria-hidden
              className={cn(
                "icon-swap-state absolute h-3 w-3 fill-current",
                running ? "icon-swap-active" : "icon-swap-inactive",
              )}
              strokeWidth={0}
            />
            <RotateCcw
              aria-hidden
              className={cn(
                "icon-swap-state absolute h-3 w-3",
                running ? "icon-swap-inactive" : "icon-swap-active",
              )}
              strokeWidth={1.8}
            />
          </span>
          {running ? "Stop" : "Retry"}
        </button>
        </div>
      )}

      {lines && lines.length > 0 && (
        <Terminal lines={lines} prompt={running ? prompt : undefined} maxHeight="280px" />
      )}

      {history && history.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-border-soft bg-surface">
          <RuntimeSection title="Command history" count={history.length}>
            {history.map((command, i) => (
              <code
                key={`${command}-${i}`}
                className="block truncate rounded-sm px-1.5 py-1 font-mono text-[11px] text-secondary hover:bg-surface-hover"
              >
                {command}
              </code>
            ))}
          </RuntimeSection>
        </div>
      )}
    </div>
  );
}
