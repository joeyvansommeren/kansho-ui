"use client";

import * as React from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { FolderOpen, ListTree, TerminalSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "@/components/ui/icon-button";
import { Tooltip } from "@/components/ui/tooltip";

export type RuntimeTab = "processes" | "files" | "terminal";

type TabIcon = React.ComponentType<{ className?: string; strokeWidth?: number }>;

const TAB_META: Record<RuntimeTab, { label: string; Icon: TabIcon }> = {
  processes: { label: "Processes", Icon: ListTree },
  files: { label: "Files & context", Icon: FolderOpen },
  terminal: { label: "Terminal", Icon: TerminalSquare },
};

const TAB_ORDER: RuntimeTab[] = ["processes", "files", "terminal"];

/**
 * ≥40px effective hit target on a 28px rail icon button (brief: hit areas).
 * The rail's gap-3 (12px) keeps adjacent extended targets from overlapping.
 */
const RAIL_HIT_AREA =
  "relative before:absolute before:-inset-1.5 before:content-['']";

/**
 * A single configurable tab. With an `icon`, the trigger is an icon-only chip
 * with a tooltip (the default rail style); without one, the trigger is a text
 * pill — which is what the IDE inspector's Review / Files / Run tabs use.
 */
export interface RuntimePanelTab<T extends string = string> {
  id: T;
  label: string;
  content: React.ReactNode;
  icon?: TabIcon;
}

export interface RuntimePanelTabsProps<T extends string = RuntimeTab> {
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /**
   * Configurable tab set. When omitted, defaults to the Processes / Files &
   * context / Terminal tabs built from the `processes` / `files` / `terminal`
   * slots below — so existing usage keeps working unchanged.
   */
  tabs?: RuntimePanelTab<T>[];
  processes?: React.ReactNode;
  files?: React.ReactNode;
  terminal?: React.ReactNode;
  /** Render as an icon-only rail; clicking an icon calls onExpand with that tab. */
  collapsed?: boolean;
  onExpand?: (value: T) => void;
  className?: string;
}

/**
 * Right runtime panel with proper tab semantics (Radix Tabs). By default it
 * shows the Processes / Files & context / Terminal tabs; pass `tabs` to drive a
 * custom set (e.g. the IDE inspector's Review / Files / Run). Collapses to an
 * icon-only rail; clicking an icon asks the host to expand to that tab.
 */
export function RuntimePanelTabs<T extends string = RuntimeTab>({
  value,
  defaultValue,
  onValueChange,
  tabs,
  processes,
  files,
  terminal,
  collapsed = false,
  onExpand,
  className,
}: RuntimePanelTabsProps<T>) {
  const defaultContent: Record<RuntimeTab, React.ReactNode> = {
    processes,
    files,
    terminal,
  };
  // When `tabs` is omitted we synthesise the default set from the slot props
  // (which are then the effective source — supply them or `tabs`). The cast is
  // sound: this branch only runs when no custom `tabs` were passed, so T is its
  // default `RuntimeTab` and the synthesised ids are exactly `RuntimeTab`.
  const resolvedTabs = (tabs ??
    TAB_ORDER.map((id) => ({
      id,
      label: TAB_META[id].label,
      icon: TAB_META[id].Icon,
      content: defaultContent[id],
    }))) as RuntimePanelTab<T>[];

  if (collapsed) {
    return (
      <div
        className={cn(
          "flex h-full w-12 flex-col items-center gap-3 border-l border-border-soft bg-sidebar py-3",
          className,
        )}
      >
        {resolvedTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Tooltip key={tab.id} content={tab.label} side="left">
              <IconButton
                aria-label={tab.label}
                onClick={() => onExpand?.(tab.id)}
                className={RAIL_HIT_AREA}
              >
                {Icon ? (
                  <Icon />
                ) : (
                  <span className="text-[12px] font-semibold">
                    {tab.label.charAt(0).toUpperCase()}
                  </span>
                )}
              </IconButton>
            </Tooltip>
          );
        })}
      </div>
    );
  }

  const resolvedDefaultValue = defaultValue ?? resolvedTabs[0]?.id;

  return (
    <Tabs.Root
      value={value}
      defaultValue={resolvedDefaultValue}
      onValueChange={(next) => onValueChange?.(next as T)}
      className={cn("flex h-full flex-col border-l border-border-soft bg-canvas", className)}
    >
      <Tabs.List
        aria-label="Runtime panel"
        className="flex h-11 shrink-0 items-center gap-1 border-b border-border-soft px-2"
      >
        {resolvedTabs.map((tab) => {
          const Icon = tab.icon;
          if (Icon) {
            return (
              <Tooltip key={tab.id} content={tab.label} side="bottom">
                <Tabs.Trigger
                  value={tab.id}
                  aria-label={tab.label}
                  className={cn(
                    "inline-grid h-7 w-7 place-items-center rounded-md text-icon-muted outline-none transition-colors hover:bg-surface-hover hover:text-icon focus-visible:ring-2 focus-visible:ring-accent/50",
                    // accent-tinted chip — bg-surface on bg-canvas was indistinguishable in both themes
                    "data-[state=active]:bg-badge-soft data-[state=active]:text-accent",
                  )}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                </Tabs.Trigger>
              </Tooltip>
            );
          }
          return (
            <Tabs.Trigger
              key={tab.id}
              value={tab.id}
              className={cn(
                "inline-flex h-7 items-center rounded-md px-2.5 text-[12px] font-medium text-secondary outline-none transition-colors hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50",
                "data-[state=active]:bg-badge-soft data-[state=active]:text-accent",
              )}
            >
              {tab.label}
            </Tabs.Trigger>
          );
        })}
      </Tabs.List>

      {resolvedTabs.map((tab) => (
        <Tabs.Content
          key={tab.id}
          value={tab.id}
          className="min-h-0 flex-1 overflow-y-auto outline-none"
        >
          {tab.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
