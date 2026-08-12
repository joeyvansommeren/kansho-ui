import * as React from "react";
import { AlertCircle, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentDot } from "@/components/ui/agent-dot";
import { Tag } from "@/components/ui/tag";
import { Time } from "@/components/ui/time";

export type MessageRole = "user" | "assistant" | "system" | "tool";
export type MessageStatus = "sending" | "streaming" | "sent" | "error";

export interface MessageBubbleProps {
  role: MessageRole;
  author?: string;
  /** Machine-parseable values (ISO/epoch/Date) tick live; freeform display
   * strings render untouched. */
  timestamp?: string | number | Date;
  status?: MessageStatus;
  children: React.ReactNode;
  meta?: React.ReactNode;
  footer?: React.ReactNode;
  density?: "comfortable" | "compact";
  /**
   * "prose" renders unboxed 15px/1.6 text; "bubble" renders the boxed chrome.
   * Defaults per role: assistant → "prose" (modern chat reads as a document,
   * not a stack of grey boxes), user + tool → "bubble". Pass explicitly to
   * override — e.g. `variant="bubble"` for a boxed assistant reply.
   */
  variant?: "bubble" | "prose";
  /**
   * Suppresses the author/timestamp/status header row and tightens the top
   * padding. Set by `MessageGroup` on the second-and-later bubbles of a
   * same-author burst so the header renders once for the whole group.
   */
  hideHeader?: boolean;
  className?: string;
}

const ROLE_LABEL: Record<MessageRole, string> = {
  user: "You",
  assistant: "Assistant",
  system: "System",
  tool: "Tool",
};

export function MessageBubble({
  role,
  author,
  timestamp,
  status = "sent",
  children,
  meta,
  footer,
  density = "comfortable",
  variant,
  hideHeader = false,
  className,
}: MessageBubbleProps) {
  const isUser = role === "user";
  const isSystem = role === "system";
  const isTool = role === "tool";
  const label = author ?? ROLE_LABEL[role];
  // Assistant replies default to unboxed prose; everyone else stays boxed.
  const effectiveVariant = variant ?? (role === "assistant" ? "prose" : "bubble");

  if (isSystem) {
    return (
      <div
        className={cn(
          "mx-auto flex max-w-[640px] items-center justify-center gap-2 rounded-full border border-border-soft bg-surface-muted px-3 py-1 text-[11px] text-secondary",
          className,
        )}
      >
        <span className="font-medium uppercase tracking-[0.06em]">System</span>
        <span className="text-secondary">{children}</span>
        {timestamp !== undefined && (
          <span className="text-tertiary/80">
            · <Time value={timestamp} />
          </span>
        )}
      </div>
    );
  }

  return (
    <article
      className={cn(
        "group/message flex w-full",
        isUser ? "flex-row-reverse" : "flex-row",
        density === "compact" ? "py-1" : "py-2",
        // Grouped children have no header to separate, so they nest tight
        // beneath the group's single header — this is the vertical reclaim.
        hideHeader && "py-0.5",
        className,
      )}
    >
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-1",
          isUser ? "items-end" : "items-start",
        )}
      >
        {!hideHeader && (
          <div
            className={cn(
              "flex items-baseline gap-2 text-[11px] text-tertiary",
              isUser && "flex-row-reverse",
            )}
          >
            {!isUser && (
              <AgentDot tone={isTool ? "neutral" : "blue"} size="sm" />
            )}
            <span className="font-medium text-secondary">{label}</span>
            {isTool && <Tag tone="accent">tool</Tag>}
            {timestamp !== undefined && <Time value={timestamp} />}
            {status === "error" && (
              // A failed message is a blocking outcome: same icon + danger tone
              // as Field's error rung, announced assertively.
              <span
                role="alert"
                className="inline-flex items-center gap-0.5 font-medium text-danger-strong"
              >
                <AlertCircle className="h-3 w-3" strokeWidth={2.2} />
                Failed
              </span>
            )}
            {status === "sending" && (
              <span aria-live="polite" className="text-tertiary">
                Sending…
              </span>
            )}
            {status === "sent" && isUser && (
              <Check className="h-3 w-3 text-tertiary" strokeWidth={2.4} />
            )}
          </div>
        )}
        <div
          className={cn(
            // Cap at the container width too: fit-content sizing would
            // otherwise let a non-wrapping child (e.g. a tool-args line) push
            // the bubble past a narrow pane instead of truncating.
            "max-w-[min(680px,100%)]",
            effectiveVariant === "prose"
              ? // Assistant prose on the canvas: no bubble chrome, a larger body
                // set at 15px/1.6 for comfortable reading.
                "text-[15px] leading-[1.6] text-primary"
              : cn(
                  "rounded-lg px-3.5 py-2.5 text-[13px] leading-[19px]",
                  isUser &&
                    // The user's own message: the soft light-grey bubble from the
                    // reference. A white inline URL pill reads cleanly on it (a white
                    // bubble would swallow it). `text-primary` flips per theme.
                    "border border-border-soft bg-surface-muted text-primary",
                  !isUser &&
                    !isTool &&
                    // The assistant reply: a clean white surface (the user's own
                    // message keeps the soft grey), so the two read as distinct
                    // and the assistant bubble feels light rather than boxed-in.
                    "border border-border-soft bg-surface text-primary",
                  isTool &&
                    "border border-dashed border-border-default bg-surface-muted/40 font-mono text-[12px] text-secondary",
                  status === "error" && "border-danger-strong/40 bg-danger-soft",
                ),
          )}
        >
          {children}
        </div>
        {meta && (
          <div className="text-[11px] leading-4 text-tertiary">{meta}</div>
        )}
        {footer && (
          <div
            className={cn(
              "mt-0.5 w-full",
              isUser ? "flex justify-end" : "flex justify-start",
            )}
          >
            {footer}
          </div>
        )}
      </div>
    </article>
  );
}
