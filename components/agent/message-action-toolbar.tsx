"use client";

import * as React from "react";
import {
  Check,
  Copy,
  GitBranch,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Share2,
  Smile,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/ui/tooltip";

export type MessageActionId =
  | "copy"
  | "retry"
  | "edit"
  | "branch"
  | "react"
  | "share"
  | "thumbs-up"
  | "thumbs-down"
  | "more";

export interface MessageAction {
  id: MessageActionId;
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
}

export interface MessageActionToolbarProps {
  actions?: MessageAction[];
  variant?: "hover" | "pinned" | "floating";
  align?: "start" | "end";
  className?: string;
}

const ICON: Partial<Record<MessageActionId, React.ReactNode>> = {
  copy: <Copy />,
  retry: <RefreshCw />,
  edit: <Pencil />,
  branch: <GitBranch />,
  react: <Smile />,
  share: <Share2 />,
  "thumbs-up": <ThumbsUp />,
  "thumbs-down": <ThumbsDown />,
  more: <MoreHorizontal />,
};

const LABEL: Record<MessageActionId, string> = {
  copy: "Copy",
  retry: "Retry",
  edit: "Edit",
  branch: "Branch from here",
  react: "React",
  share: "Share",
  "thumbs-up": "Good response",
  "thumbs-down": "Bad response",
  more: "More",
};

export function makeActions(ids: MessageActionId[]): MessageAction[] {
  return ids.map((id) => ({
    id,
    label: LABEL[id],
    icon: ICON[id],
  }));
}

export function MessageActionToolbar({
  actions = makeActions(["copy", "retry", "edit", "branch", "more"]),
  variant = "hover",
  align = "start",
  className,
}: MessageActionToolbarProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-md bg-surface p-0.5 shadow-card",
        variant === "hover" &&
          // Enter-only reveal: 150ms while the message is hovered/focused;
          // the base 75ms duration governs the exit so the toolbar never
          // lags behind a pointer that has already left.
          "opacity-0 transition-opacity duration-75 ease-out group-hover/message:opacity-100 group-hover/message:duration-150 group-focus-within/message:opacity-100 group-focus-within/message:duration-150",
        variant === "floating" &&
          "shadow-elevated",
        align === "end" && "ml-auto",
        className,
      )}
    >
      {actions.map((action) => (
        <ToolbarButton key={action.id} action={action} />
      ))}
    </div>
  );
}

function ToolbarButton({ action }: { action: MessageAction }) {
  const isCopy = action.id === "copy";
  const [copied, setCopied] = React.useState(false);

  const handleClick = () => {
    if (action.disabled) return;
    if (isCopy) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    }
    action.onClick?.();
  };

  const button = (
    <button
      type="button"
      onClick={handleClick}
      disabled={action.disabled}
      aria-label={action.label}
      aria-pressed={action.active}
      className={cn(
        "inline-grid h-6 w-6 place-items-center rounded-sm text-icon-muted press-feedback outline-none hover:bg-surface-hover hover:text-icon focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:h-3.5 [&_svg]:w-3.5",
        action.active && "bg-surface-muted text-primary",
      )}
    >
      {isCopy ? (
        <>
          <span className="sr-only" aria-live="polite">
            {copied ? "Copied" : ""}
          </span>
          <span className="relative inline-grid place-items-center h-3.5 w-3.5">
            <span className={cn("absolute inset-0 grid place-items-center icon-swap-state", copied ? "icon-swap-inactive" : "icon-swap-active")}>
              {action.icon}
            </span>
            <span className={cn("absolute inset-0 grid place-items-center icon-swap-state", copied ? "icon-swap-active" : "icon-swap-inactive")}>
              <Check />
            </span>
          </span>
        </>
      ) : (
        action.icon
      )}
    </button>
  );

  return (
    <Tooltip content={action.label} side="top">
      {button}
    </Tooltip>
  );
}
