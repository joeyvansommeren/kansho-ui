"use client";

import * as React from "react";
import {
  ArrowUp,
  AtSign,
  Command,
  Paperclip,
  Sparkles,
  Square,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/loaders/spinner";
import { IconButton } from "@/components/ui/icon-button";
import { Tag } from "@/components/ui/tag";

export type ComposeState = "idle" | "typing" | "submitting" | "streaming" | "disabled";

function readIsMac(): boolean {
  if (typeof navigator === "undefined") return true;
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } })
      .userAgentData?.platform ?? navigator.userAgent;
  return /Mac|iPhone|iPad|iPod/i.test(platform);
}

function subscribeNoop() {
  return () => {};
}

function useIsMac(): boolean {
  return React.useSyncExternalStore(subscribeNoop, readIsMac, () => true);
}

export interface ComposeAttachment {
  id: string;
  label: string;
  kind?: "file" | "image" | "url";
}

export interface ComposeBoxProps {
  value?: string;
  placeholder?: string;
  state?: ComposeState;
  model?: string;
  skill?: string;
  mode?: string;
  attachments?: ComposeAttachment[];
  hint?: string;
  showKeyboardHint?: boolean;
  /**
   * Which keystroke sends. `"enter"` (default) matches mainstream 2026 chat:
   * Enter sends, Shift+Enter inserts a newline. `"mod-enter"` requires
   * ⌘/Ctrl+Enter to send (Enter always inserts a newline). ⌘/Ctrl+Enter sends
   * in both modes.
   */
  submitKey?: "enter" | "mod-enter";
  onChange?: (value: string) => void;
  onSubmit?: () => void;
  onStop?: () => void;
  /**
   * When provided, the operator may keep typing and submit *while streaming*:
   * the submit queues the message instead of sending it, and a dismissible
   * "Queued: …" chip appears above the input. Without this handler, submit
   * stays hard-disabled during streaming (Stop is the only option) — unchanged.
   */
  onQueue?: (value: string) => void;
  /** Fired when the queued-message chip is dismissed via its ×. */
  onDequeue?: () => void;
  onAttach?: () => void;
  onPickSkill?: () => void;
  onPickModel?: () => void;
  onPickMode?: () => void;
  onMention?: () => void;
  onRemoveAttachment?: (id: string) => void;
  className?: string;
}

// Shared style for the skill / mode / model pills in the controls row.
const pillClassName =
  "inline-flex h-7 items-center gap-1 rounded-full border border-border-soft bg-surface px-2 text-[11px] font-medium text-secondary transition-colors hover:border-border-default hover:bg-surface-hover hover:text-primary disabled:cursor-not-allowed";

export function ComposeBox({
  value,
  placeholder = "Ask the agent…",
  state = "idle",
  model,
  skill,
  mode,
  attachments,
  hint,
  showKeyboardHint = true,
  submitKey = "enter",
  onChange,
  onSubmit,
  onStop,
  onQueue,
  onDequeue,
  onAttach,
  onPickSkill,
  onPickModel,
  onPickMode,
  onMention,
  onRemoveAttachment,
  className,
}: ComposeBoxProps) {
  const [internal, setInternal] = React.useState(value ?? "");
  const isControlled = value !== undefined;
  const current = isControlled ? (value ?? "") : internal;

  // The message parked while the agent is still streaming its previous reply.
  // Self-contained micro-state: it appears only when `onQueue` is wired, and
  // clears when the operator dismisses its chip (never auto-sent from here —
  // draining the queue is the parent's job once streaming ends).
  const [queued, setQueued] = React.useState<string | null>(null);

  // Platform detection for the keyboard hint. Read from navigator via
  // useSyncExternalStore so the value is hydration-safe and avoids the
  // set-state-in-effect lint rule. Server snapshot is "mac" (the typical
  // operator); client snapshot reads navigator on mount.
  const isMac = useIsMac();

  const disabled = state === "disabled";
  const isStreaming = state === "streaming";
  const isSubmitting = state === "submitting";
  const canSubmit =
    !!onSubmit &&
    !disabled &&
    !isSubmitting &&
    !isStreaming &&
    current.trim().length > 0;
  // While streaming, an `onQueue` handler turns submit into a park action
  // instead of leaving it hard-disabled: type ahead and the next message waits.
  const canQueue = isStreaming && !!onQueue && current.trim().length > 0;

  const handleChange = (next: string) => {
    if (!isControlled) setInternal(next);
    onChange?.(next);
  };

  // Single submit path shared by the button and the keyboard: queue if we can
  // (streaming + onQueue), otherwise send. Clears the input on queue so the
  // operator can start the next line while the chip holds the parked text.
  const submit = () => {
    if (canQueue) {
      onQueue?.(current.trim());
      setQueued(current.trim());
      handleChange("");
      return;
    }
    if (canSubmit) onSubmit?.();
  };

  const handleDequeue = () => {
    setQueued(null);
    onDequeue?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter") return;
    // ⌘/Ctrl+Enter always sends (or queues), in both modes.
    if (e.metaKey || e.ctrlKey) {
      e.preventDefault();
      submit();
      return;
    }
    // Plain Enter only sends in the default "enter" mode — never with Shift
    // held (that's a deliberate newline), and never mid-IME-composition, where
    // Enter commits the candidate text rather than the message.
    if (submitKey === "enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div
      className={cn(
        // Compose is the primary generation control, so it keeps the
        // accent-toned focus treatment as the agent-input affordance.
        // §15 focus convention: accent border + 2px accent/50 ring — matches
        // Input, Field, and CommandInput so the kit agrees with itself.
        "flex w-full max-w-[760px] flex-col gap-2 rounded-xl border border-border-soft bg-surface px-3 py-2.5 shadow-subtle transition-[border-color,box-shadow] duration-150 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/50",
        disabled && "opacity-60",
        className,
      )}
    >
      {attachments && attachments.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {attachments.map((a) => (
            <Tag
              key={a.id}
              tone="neutral"
              onRemove={onRemoveAttachment ? () => onRemoveAttachment(a.id) : undefined}
            >
              <Paperclip className="h-2.5 w-2.5" strokeWidth={2.2} />
              <span className="max-w-[180px] truncate">{a.label}</span>
            </Tag>
          ))}
        </div>
      )}

      {queued && (
        <div className="flex">
          <Tag tone="neutral" onRemove={handleDequeue}>
            <span className="text-tertiary">Queued:</span>
            <span className="max-w-[220px] truncate">{queued}</span>
          </Tag>
        </div>
      )}

      <textarea
        aria-label="Message"
        value={current}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={3}
        className={cn(
          "min-h-[60px] w-full resize-none border-0 bg-transparent p-0 text-[13px] leading-[19px] text-primary outline-none placeholder:text-tertiary disabled:cursor-not-allowed",
        )}
      />

      <div className="flex items-end justify-between gap-2">
        <div className="flex items-center gap-1">
          {onAttach && (
            <IconButton
              aria-label="Attach"
              onClick={onAttach}
              disabled={disabled}
              className="h-7 w-7"
            >
              <Paperclip />
            </IconButton>
          )}
          {onMention && (
            <IconButton
              aria-label="Mention"
              onClick={onMention}
              disabled={disabled}
              className="h-7 w-7"
            >
              <AtSign />
            </IconButton>
          )}
          {(skill || onPickSkill) && (
            onPickSkill ? (
              <button
                type="button"
                onClick={onPickSkill}
                disabled={disabled}
                className={pillClassName}
              >
                <Sparkles className="h-3 w-3 text-accent" strokeWidth={2.2} />
                {skill ?? "Skills"}
              </button>
            ) : (
              <span className={pillClassName}>
                <Sparkles className="h-3 w-3 text-accent" strokeWidth={2.2} />
                {skill}
              </span>
            )
          )}
          {(mode || onPickMode) && (
            onPickMode ? (
              <button
                type="button"
                onClick={onPickMode}
                disabled={disabled}
                className={pillClassName}
              >
                {mode ?? "Mode"}
              </button>
            ) : (
              <span className={pillClassName}>{mode}</span>
            )
          )}
          {(model || onPickModel) && (
            onPickModel ? (
              <button
                type="button"
                onClick={onPickModel}
                disabled={disabled}
                className={pillClassName}
              >
                {model ?? "Model"}
              </button>
            ) : (
              <span className={pillClassName}>{model}</span>
            )
          )}
        </div>

        <div className="flex items-center gap-2">
          {hint && <span className="text-[11px] text-tertiary">{hint}</span>}
          {showKeyboardHint && !isStreaming && !isSubmitting && (
            <span className="hidden items-center gap-1 text-[11px] text-tertiary sm:inline-flex">
              <kbd className="inline-flex items-center gap-0.5 rounded-sm border border-border-soft bg-surface-muted px-1 py-0.5 font-mono text-[10px] leading-none">
                {submitKey === "mod-enter" &&
                  (isMac ? (
                    <Command className="h-2.5 w-2.5" strokeWidth={2.2} />
                  ) : (
                    <span>Ctrl</span>
                  ))}
                ↵
              </kbd>
              to send
            </span>
          )}
          {isStreaming ? (
            <>
              {/* With onQueue wired, a filled draft can be parked mid-stream —
                  the send affordance stays reachable next to Stop. */}
              {onQueue && (
                <button
                  type="button"
                  onClick={submit}
                  disabled={!canQueue}
                  aria-label="Queue message"
                  className={cn(
                    "inline-grid h-8 w-8 place-items-center rounded-md text-inverse press-feedback outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                    canQueue
                      ? "bg-primary hover:bg-primary-hover"
                      : "bg-surface-muted text-disabled",
                  )}
                >
                  <ArrowUp className="h-4 w-4" strokeWidth={2.4} />
                </button>
              )}
              {onStop && (
                <button
                  type="button"
                  onClick={onStop}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-soft bg-surface px-2.5 text-[12px] font-medium text-secondary press-feedback outline-none hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  <Square className="h-3 w-3 fill-current" strokeWidth={0} />
                  Stop
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={!canSubmit}
              aria-label="Send"
              className={cn(
                "inline-grid h-8 w-8 place-items-center rounded-md text-inverse press-feedback outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                canSubmit
                  ? "bg-primary hover:bg-primary-hover"
                  : "bg-surface-muted text-disabled",
              )}
            >
              {isSubmitting ? (
                <Spinner size="md" />
              ) : (
                <ArrowUp className="h-4 w-4" strokeWidth={2.4} />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
