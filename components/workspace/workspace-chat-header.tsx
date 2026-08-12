"use client";

import * as React from "react";
import {
  Archive,
  Copy,
  GitBranch,
  MoreHorizontal,
  PanelRightClose,
  PanelRightOpen,
  Share2,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "@/components/ui/icon-button";
import { Tooltip } from "@/components/ui/tooltip";
import { DropdownMenu } from "@/components/ui/dropdown-menu";

export interface WorkspaceChatHeaderProps {
  title: string;
  workspace?: string;
  /** Leading workspace glyph. */
  icon?: LucideIcon;
  /** Toggles the runtime panel; shows a panel icon when provided. */
  onToggleRuntime?: () => void;
  /** Whether the runtime panel is currently open (drives the toggle icon). */
  runtimeOpen?: boolean;
  /** Session-options menu actions. Each item renders only when its handler
      is wired; the menu hides entirely when none are. */
  onShare?: () => void;
  onDuplicate?: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
  className?: string;
}

/** Center-pane header: workspace glyph, session title, and an overflow menu. */
export function WorkspaceChatHeader({
  title,
  workspace,
  icon: Icon = GitBranch,
  onToggleRuntime,
  runtimeOpen = true,
  onShare,
  onDuplicate,
  onArchive,
  onDelete,
  className,
}: WorkspaceChatHeaderProps) {
  const hasMenu = !!(onShare || onDuplicate || onArchive || onDelete);
  return (
    <header
      className={cn(
        "flex h-11 items-center gap-2.5 border-b border-border-soft px-4",
        className,
      )}
    >
      <span className="inline-grid h-6 w-6 shrink-0 place-items-center rounded-md bg-surface-muted text-icon-muted">
        <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-medium text-primary">{title}</div>
        {workspace && (
          <div className="truncate text-[11px] text-tertiary">{workspace}</div>
        )}
      </div>

      {onToggleRuntime && (
        <Tooltip content={runtimeOpen ? "Hide runtime panel" : "Show runtime panel"}>
          <IconButton
            aria-label={runtimeOpen ? "Hide runtime panel" : "Show runtime panel"}
            onClick={onToggleRuntime}
            // §16 button exception: a true push-button may take press-feedback.
            // The transition override re-declares the base set + transform so
            // the scale tweens instead of snapping.
            className="press-feedback transition-[background-color,color,transform]"
          >
            {runtimeOpen ? <PanelRightClose /> : <PanelRightOpen />}
          </IconButton>
        </Tooltip>
      )}

      {hasMenu && (
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <IconButton aria-label="Session options">
              <MoreHorizontal />
            </IconButton>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content
            align="end"
            // Origin-aware enter: the menu grows from its trigger (Radix
            // transform-origin var), 150ms quint in, faster fade-zoom out.
            className={cn(
              "origin-(--radix-dropdown-menu-content-transform-origin)",
              "motion-safe:data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:duration-150 data-[state=open]:ease-out-quint",
              "motion-safe:data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:duration-100",
            )}
          >
            {onShare && (
              <DropdownMenu.Item onSelect={onShare}>
                <Share2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                Share session
              </DropdownMenu.Item>
            )}
            {onDuplicate && (
              <DropdownMenu.Item onSelect={onDuplicate}>
                <Copy className="h-3.5 w-3.5" strokeWidth={1.8} />
                Duplicate
              </DropdownMenu.Item>
            )}
            {onArchive && (
              <DropdownMenu.Item onSelect={onArchive}>
                <Archive className="h-3.5 w-3.5" strokeWidth={1.8} />
                Archive
              </DropdownMenu.Item>
            )}
            {onDelete && (
              <>
                <DropdownMenu.Separator />
                <DropdownMenu.Item destructive onSelect={onDelete}>
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Delete session
                </DropdownMenu.Item>
              </>
            )}
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      )}
    </header>
  );
}
