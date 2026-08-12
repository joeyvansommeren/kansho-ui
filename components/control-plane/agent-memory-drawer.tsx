"use client";

import * as React from "react";
import { Pin, Search, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet } from "@/components/surfaces/modal";
import { Tag } from "@/components/ui/tag";

export type MemoryKind = "working" | "persistent" | "scratch" | "skill";

export interface MemoryEntry {
  id: string;
  kind: MemoryKind;
  /** One-line fact or instruction. */
  body: string;
  /** Source the memory was derived from. */
  source?: string;
  /** Tag chips for filtering. */
  tags?: string[];
  /** 0..1 — how much weight the agent puts on this memory. */
  confidence?: number;
  /** ISO-ish timestamp display string. */
  updatedAt?: string;
  pinned?: boolean;
}

export interface AgentMemoryDrawerProps {
  open: boolean;
  onClose: () => void;
  agent: { name: string; model?: string };
  entries: MemoryEntry[];
  /** Show an inline filter + search at the top. */
  searchable?: boolean;
  onPin?: (id: string) => void;
  onDelete?: (id: string) => void;
  className?: string;
}

const KIND_TONE = {
  working: "accent",
  persistent: "success",
  scratch: "warning",
  skill: "neutral",
} as const;

// Filter-chip order for the kind segmented control — static, so module scope
// keeps one array identity across renders.
const KIND_FILTERS: (MemoryKind | "all")[] = ["all", "working", "persistent", "scratch", "skill"];

export function AgentMemoryDrawer({
  open,
  onClose,
  agent,
  entries,
  searchable = true,
  onPin,
  onDelete,
  className,
}: AgentMemoryDrawerProps) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      side="right"
      width={480}
      title={`${agent.name} · memory`}
      description={agent.model}
      className={cn(
        // Drawer choreography: iOS-derived panel curve, exit faster than enter.
        "ease-panel data-[state=open]:duration-250 data-[state=closed]:duration-180",
        className,
      )}
    >
      <MemoryDrawerBody
        entries={entries}
        searchable={searchable}
        onPin={onPin}
        onDelete={onDelete}
      />
    </Sheet>
  );
}

function MemoryDrawerBody({
  entries,
  searchable,
  onPin,
  onDelete,
}: {
  entries: MemoryEntry[];
  searchable: boolean;
  onPin?: (id: string) => void;
  onDelete?: (id: string) => void;
}) {
  const [query, setQuery] = React.useState("");
  const [kind, setKind] = React.useState<MemoryKind | "all">("all");

  const filtered = entries.filter((e) => {
    if (kind !== "all" && e.kind !== kind) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      e.body.toLowerCase().includes(q) ||
      e.source?.toLowerCase().includes(q) ||
      e.tags?.some((t) => t.toLowerCase().includes(q))
    );
  });

  function handleKindKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const currentIndex = KIND_FILTERS.indexOf(kind);
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setKind(KIND_FILTERS[(currentIndex + 1) % KIND_FILTERS.length]);
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setKind(KIND_FILTERS[(currentIndex - 1 + KIND_FILTERS.length) % KIND_FILTERS.length]);
    }
  }

  return (
    <div className="flex flex-col gap-3 -m-4 p-4">
      {searchable && (
        <div className="flex flex-col gap-2">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-tertiary" strokeWidth={1.8} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search memory"
              placeholder="Search memory…"
              className="h-8 w-full rounded-md border border-border-default bg-surface pl-7 pr-2 text-[12px] text-primary transition-[border-color,box-shadow] duration-150 placeholder:text-tertiary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
          </label>
          <div
            role="radiogroup"
            aria-label="Memory kind filter"
            onKeyDown={handleKindKeyDown}
            className="flex flex-wrap gap-1"
          >
            {KIND_FILTERS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                role="radio"
                aria-checked={kind === k}
                aria-label={k === "all" ? "Show all memory kinds" : `Show ${k} memory`}
                tabIndex={kind === k ? 0 : -1}
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50",
                  kind === k
                    ? "bg-primary text-inverse"
                    : "bg-surface-muted text-tertiary hover:text-secondary",
                )}
              >
                {k}
              </button>
            ))}
          </div>
          <p className="sr-only" role="status" aria-live="polite">
            {filtered.length} memory {filtered.length === 1 ? "entry" : "entries"} shown
          </p>
        </div>
      )}

      <ul className="flex flex-col gap-1.5">
        {filtered.length === 0 && (
          <li className="rounded-md border border-dashed border-border-soft px-3 py-4 text-center text-pretty text-[12px] text-tertiary">
            No memory entries match the filter.
          </li>
        )}
        {filtered.map((e) => {
          const confPct = typeof e.confidence === "number" ? Math.round(e.confidence * 100) : null;
          return (
            <li
              key={e.id}
              className={cn(
                "flex flex-col gap-1.5 rounded-md border bg-surface px-2.5 py-2",
                e.pinned ? "border-accent/40 bg-accent-soft" : "border-border-soft",
              )}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <Tag tone={KIND_TONE[e.kind] as "accent" | "success" | "warning" | "neutral"}>
                  {e.kind}
                </Tag>
                {confPct !== null && (
                  <span className="text-[10px] font-medium tabular-nums text-tertiary">
                    conf {confPct}%
                  </span>
                )}
                {e.updatedAt && (
                  <span className="ml-auto text-[10px] tabular-nums text-tertiary">
                    {e.updatedAt}
                  </span>
                )}
              </div>
              <p className="text-pretty text-[12px] text-primary">{e.body}</p>
              {e.source && (
                <p className="font-mono text-[10px] text-tertiary">{e.source}</p>
              )}
              {e.tags && e.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {e.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-sm bg-surface-muted px-1 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-tertiary"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
              {(onPin || onDelete) && (
                <div className="flex items-center justify-end gap-1 pt-0.5">
                  {onPin && (
                    <button
                      type="button"
                      onClick={() => onPin(e.id)}
                      className={cn(
                        "relative inline-grid h-7 w-7 place-items-center rounded-md outline-none press-feedback before:absolute before:-inset-1.5 before:content-[''] hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50",
                        e.pinned ? "text-accent" : "text-tertiary",
                      )}
                      aria-label={e.pinned ? "Unpin memory" : "Pin memory"}
                    >
                      <Pin className="h-3 w-3" strokeWidth={1.8} />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(e.id)}
                      className="relative inline-grid h-7 w-7 place-items-center rounded-md text-tertiary outline-none press-feedback before:absolute before:-inset-1.5 before:content-[''] hover:bg-danger-soft hover:text-danger-strong focus-visible:ring-2 focus-visible:ring-danger-strong/20"
                      aria-label="Delete memory"
                    >
                      <Trash2 className="h-3 w-3" strokeWidth={1.8} />
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
