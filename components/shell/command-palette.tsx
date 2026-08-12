"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Command as CommandPrimitive, useCommandState } from "cmdk";
import { CornerDownLeft, Search, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Kbd } from "@/components/ui/kbd";

export interface CommandPaletteItem {
  id: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  shortcut?: string;
  group?: string;
  keywords?: string;
  onSelect?: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  items: CommandPaletteItem[];
  /** Items surfaced in the Recent section when the query is empty. */
  recents?: CommandPaletteItem[];
  placeholder?: string;
  emptyLabel?: string;
  /** Short, action-oriented hint shown under the empty label. */
  emptyHint?: string;
  /** Optional fallback action shown when no results match a non-empty query. */
  onEmptyAction?: (query: string) => void;
  emptyActionLabel?: (query: string) => string;
}

export function CommandPalette({
  open,
  onClose,
  items,
  recents,
  placeholder = "Type a command, search, or jump…",
  emptyLabel = "Nothing matches your search.",
  emptyHint = "Try a shorter query, or press esc to dismiss.",
  onEmptyAction,
  emptyActionLabel = (value) => `Search the web for "${value}"`,
}: CommandPaletteProps) {
  const [query, setQuery] = React.useState("");
  const groups = React.useMemo(() => {
    const map = new Map<string, CommandPaletteItem[]>();
    for (const item of items) {
      const key = item.group ?? "General";
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [items]);

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setQuery("");
          onClose();
        }
      }}
    >
      <DialogPrimitive.Portal>
        {/* Keyboard-summoned surface: a ⌘K palette opens dozens of times a
            day, so it gets no entrance choreography — an imperceptible 100ms
            fade at most, never a zoom or slide. */}
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-overlay duration-100 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=closed]:duration-75" />
        <DialogPrimitive.Content
          aria-label="Command palette"
          className={cn(
            // Leave a 16px gutter each side on small viewports; only widen to
            // the 480px floor once there's room (sm+), so a phone-width screen
            // no longer overflows horizontally.
            "fixed left-1/2 top-[12vh] z-50 w-[calc(100vw-32px)] max-w-[640px] sm:min-w-[480px] -translate-x-1/2 overflow-hidden rounded-lg bg-surface shadow-elevated outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
            "duration-100 ease-out-quint data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=closed]:duration-75",
          )}
        >
          <DialogPrimitive.Title className="sr-only">Command palette</DialogPrimitive.Title>
          <CommandPrimitive label="Command palette">
            <div className="flex items-center gap-2 border-b border-border-soft px-3">
              <Search className="h-3.5 w-3.5 text-tertiary" strokeWidth={1.8} />
              <CommandPrimitive.Input
                value={query}
                onValueChange={setQuery}
                placeholder={placeholder}
                className="h-11 flex-1 bg-transparent text-[13px] text-primary placeholder:text-tertiary outline-none"
              />
              {/* A real button (not asChild onto <kbd>) so the close
                  affordance is tabbable and carries the spec focus ring; the
                  Kbd inside supplies the shared chip look. */}
              <DialogPrimitive.Close className="group rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-accent/50">
                <Kbd className="transition-colors group-hover:text-secondary">esc</Kbd>
              </DialogPrimitive.Close>
            </div>
            <CommandPrimitive.List className="max-h-[360px] overflow-y-auto p-1">
              <CommandPrimitive.Empty className="flex flex-col items-center gap-1 px-3 py-6 text-center text-[12px]">
                <span className="text-balance font-medium text-secondary">{emptyLabel}</span>
                {emptyHint && (
                  <span className="text-pretty text-[11px] text-tertiary">{emptyHint}</span>
                )}
                {onEmptyAction && query.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onEmptyAction(query.trim());
                      setQuery("");
                      onClose();
                    }}
                    className="mt-1 rounded-sm px-2 py-1 text-[11px] font-medium text-accent outline-none transition-colors hover:bg-surface-hover hover:text-accent-strong focus-visible:ring-2 focus-visible:ring-accent/50"
                  >
                    {emptyActionLabel(query.trim())}
                  </button>
                )}
              </CommandPrimitive.Empty>
              {/* No recents → no section; an empty "Recent" header is just noise. */}
              {!query && recents && recents.length > 0 && (
                <CommandPrimitive.Group
                  heading="Recent"
                  className={cn(
                    "mb-1",
                    "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2",
                    "[&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.06em] [&_[cmdk-group-heading]]:text-tertiary",
                  )}
                >
                  {recents.map((item) => (
                    <PaletteItem key={item.id} item={item} onClose={onClose} />
                  ))}
                </CommandPrimitive.Group>
              )}
              {groups.map(([group, list]) => (
                <CommandPrimitive.Group
                  key={group}
                  heading={group}
                  className={cn(
                    "mb-1",
                    "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2",
                    "[&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.06em] [&_[cmdk-group-heading]]:text-tertiary",
                  )}
                >
                  {list.map((item) => (
                    <PaletteItem key={item.id} item={item} onClose={onClose} />
                  ))}
                </CommandPrimitive.Group>
              ))}
            </CommandPrimitive.List>
            <div className="flex items-center justify-between border-t border-border-soft px-3 py-1.5 text-[10px] text-tertiary">
              <span>
                {query ? (
                  <PaletteMatchCount total={items.length} />
                ) : (
                  <><span className="tabular-nums">{items.length}</span>{" items"}</>
                )}
              </span>
              <span className="flex items-center gap-2">
                <Kbd>↑↓</Kbd>{" "}
                navigate
                <Kbd>↵</Kbd>{" "}
                select
              </span>
            </div>
          </CommandPrimitive>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function PaletteItem({
  item,
  onClose,
}: {
  item: CommandPaletteItem;
  onClose: () => void;
}) {
  const Icon = item.icon;
  const keywords = [item.label, item.description, item.keywords, item.group].filter(
    (t): t is string => Boolean(t),
  );
  return (
    <CommandPrimitive.Item
      value={item.id}
      keywords={keywords}
      onSelect={() => {
        item.onSelect?.();
        onClose();
      }}
      className={cn(
        // No transition: on a keyboard surface the selection highlight must
        // track arrow keys instantly, never trail behind them.
        "group flex w-full cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-left outline-none",
        "data-[selected=true]:bg-surface-hover",
      )}
    >
      {Icon ? (
        <Icon className="h-3.5 w-3.5 shrink-0 text-icon-muted" strokeWidth={1.8} />
      ) : (
        <span className="h-3.5 w-3.5 shrink-0" />
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium text-primary">
          {item.label}
        </span>
        {item.description && (
          <span className="block truncate text-[11px] text-tertiary">
            {item.description}
          </span>
        )}
      </span>
      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
      <CornerDownLeft
        className="h-3 w-3 text-tertiary opacity-0 group-data-[selected=true]:opacity-100"
        strokeWidth={1.8}
        aria-hidden
      />
    </CommandPrimitive.Item>
  );
}

// Read the live match count from cmdk's own filtered state so the footer can
// never contradict the rendered list. A home-grown substring matcher used to
// disagree with cmdk's fuzzy filter (e.g. "0 matches" above a visible row).
function PaletteMatchCount({ total }: { total: number }) {
  const count = useCommandState((state) => state.filtered.count);
  return (
    <>
      <span className="tabular-nums">{count}</span>
      {" of "}
      <span className="tabular-nums">{total}</span>
      {" matches"}
    </>
  );
}
