"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

export type SourceTab = "laptop" | "cloud" | "knowledge";

type TabItem = { id: SourceTab; label: string };
type SubtabItem<T extends string> = { id: T; label: string };

const TABS: TabItem[] = [
  { id: "laptop", label: "Laptop" },
  { id: "cloud", label: "Cloud" },
  { id: "knowledge", label: "Knowledge" },
];

/* Bar icon buttons are 32px squares; extend the hit area vertically to a
   40px effective target (horizontal stays put — the two buttons sit 2px
   apart and hit areas must never overlap). press-feedback is the ratified
   §16 button exception; transform joins the transition list so the press
   eases rather than snaps. */
const BAR_ICON_BUTTON =
  "press-feedback relative transition-[background-color,color,transform] before:absolute before:inset-x-0 before:-inset-y-1 before:content-['']";

interface TabsBarProps {
  active: SourceTab;
  onChange?: (tab: SourceTab) => void;
  onClose?: () => void;
  onSearchClick?: () => void;
  tabs?: TabItem[];
  className?: string;
}

export function TabsBar({
  active,
  onChange,
  onClose,
  onSearchClick,
  tabs = TABS,
  className,
}: TabsBarProps) {
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const focusTab = React.useCallback((index: number) => {
    const count = tabs.length;
    if (count === 0) return;
    const nextIndex = (index + count) % count;
    tabRefs.current[nextIndex]?.focus();
  }, [tabs.length]);

  return (
    <div
      role="tablist"
      aria-label="Source"
      className={cn(
        "flex items-center gap-1 border-b border-border-soft px-3 py-2.5",
        className,
      )}
    >
      {tabs.map((tab, index) => {
        const isActive = active === tab.id;
        return (
          // Panel-id contract: the consumer renders the active tab's content
          // with role="tabpanel", id={`${tab.id}-panel`}, and
          // aria-labelledby={`${tab.id}-tab`} so this tab points at its panel.
          <button
            key={tab.id}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`${tab.id}-tab`}
            aria-controls={`${tab.id}-panel`}
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange?.(tab.id)}
            onKeyDown={(event) => {
              switch (event.key) {
                case "ArrowRight":
                case "ArrowDown":
                  event.preventDefault();
                  focusTab(index + 1);
                  onChange?.(tabs[(index + 1) % tabs.length].id);
                  break;
                case "ArrowLeft":
                case "ArrowUp":
                  event.preventDefault();
                  focusTab(index - 1);
                  onChange?.(tabs[(index - 1 + tabs.length) % tabs.length].id);
                  break;
                case "Home":
                  event.preventDefault();
                  focusTab(0);
                  onChange?.(tabs[0].id);
                  break;
                case "End":
                  event.preventDefault();
                  focusTab(tabs.length - 1);
                  onChange?.(tabs[tabs.length - 1].id);
                  break;
              }
            }}
            className={cn(
              "h-8 rounded-md px-3 text-[14px] leading-5 outline-none transition-[background-color,color] duration-150 focus-visible:ring-2 focus-visible:ring-accent/50",
              isActive
                ? "bg-surface-muted font-medium text-primary"
                : "font-normal text-tertiary hover:bg-surface-hover hover:text-secondary",
            )}
          >
            {tab.label}
          </button>
        );
      })}

      {(onSearchClick || onClose) && (
        <div className="ml-auto flex items-center gap-0.5">
          {onSearchClick && (
            <IconButton
              aria-label="Search"
              onClick={onSearchClick}
              className={cn("h-8 w-8 rounded-md [&_svg]:h-4 [&_svg]:w-4", BAR_ICON_BUTTON)}
            >
              <Search strokeWidth={1.8} />
            </IconButton>
          )}
          {onClose && (
            <IconButton
              aria-label="Close"
              onClick={onClose}
              className={cn("h-8 w-8 rounded-md [&_svg]:h-4 [&_svg]:w-4", BAR_ICON_BUTTON)}
            >
              <X strokeWidth={1.8} />
            </IconButton>
          )}
        </div>
      )}
    </div>
  );
}

interface TabsBarSubtabsProps<T extends string> {
  active: T;
  tabs: ReadonlyArray<SubtabItem<T>>;
  onChange?: (tab: T) => void;
  "aria-label"?: string;
  className?: string;
}

export function TabsBarSubtabs<T extends string>({
  active,
  tabs,
  onChange,
  "aria-label": ariaLabel = "Sections",
  className,
}: TabsBarSubtabsProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn("flex items-center gap-0.5", className)}
    >
      {tabs.map((tab) => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            aria-current={isActive ? "true" : undefined}
            onClick={() => onChange?.(tab.id)}
            className={cn(
              "h-7 rounded-md px-2.5 text-[12px] leading-4 outline-none transition-[background-color,color] duration-150 focus-visible:ring-2 focus-visible:ring-accent/50",
              isActive
                ? "bg-surface-muted font-semibold text-primary"
                : "font-normal text-tertiary hover:bg-surface-hover hover:text-secondary",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
