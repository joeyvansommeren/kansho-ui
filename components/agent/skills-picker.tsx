"use client";

import * as React from "react";
import { Check, Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SkillEntry {
  id: string;
  name: string;
  description?: string;
  group?: string;
  icon?: React.ReactNode;
  recentlyUsed?: boolean;
  shortcut?: string;
  disabled?: boolean;
}

export interface SkillsPickerProps {
  skills: SkillEntry[];
  selectedIds?: string[];
  multi?: boolean;
  placeholder?: string;
  emptyLabel?: string;
  recentLabel?: string;
  onSelect?: (id: string) => void;
  className?: string;
}

export function SkillsPicker({
  skills,
  selectedIds,
  multi = false,
  placeholder = "Search skills…",
  emptyLabel = "No skills match.",
  recentLabel = "Recently used",
  onSelect,
  className,
}: SkillsPickerProps) {
  const [query, setQuery] = React.useState("");
  const selected = React.useMemo(
    () => new Set(selectedIds ?? []),
    [selectedIds],
  );

  const filtered = React.useMemo(() => {
    if (!query.trim()) return skills;
    const q = query.trim().toLowerCase();
    return skills.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q),
    );
  }, [skills, query]);

  const recent = filtered.filter((s) => s.recentlyUsed);
  const groups = React.useMemo(() => {
    const map = new Map<string, SkillEntry[]>();
    for (const s of filtered) {
      if (s.recentlyUsed) continue;
      const key = s.group ?? "All";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(s);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div
      // Standalone panel (no positioning primitive), so the enter grows from
      // the top edge — where a trigger would sit — rather than a Radix
      // transform-origin var. Enter-only: the panel unmounts with its parent.
      className={cn(
        "flex w-[340px] origin-top flex-col overflow-hidden rounded-xl bg-surface shadow-elevated",
        "animate-in fade-in-0 zoom-in-95 duration-200 ease-out-quint motion-reduce:animate-none",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-border-soft px-3 py-2">
        <Search className="h-3.5 w-3.5 text-icon-muted" strokeWidth={2} />
        <input
          type="text"
          aria-label="Search skills"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full border-0 bg-transparent p-0 text-[12px] text-primary outline-none placeholder:text-tertiary focus-visible:ring-2 focus-visible:ring-accent/50"
          autoFocus
        />
        <span className="text-[10px] uppercase tracking-[0.06em] text-tertiary">
          {filtered.length}
        </span>
      </div>

      <div className="max-h-[360px] overflow-y-auto py-1.5">
        {filtered.length === 0 && (
          <div className="px-3 py-6 text-balance text-center text-[12px] text-tertiary">
            {emptyLabel}
          </div>
        )}

        {recent.length > 0 && (
          <Group title={recentLabel}>
            {recent.map((s) => (
              <SkillRow
                key={s.id}
                entry={s}
                selected={selected.has(s.id)}
                onSelect={onSelect}
                multi={multi}
              />
            ))}
          </Group>
        )}

        {groups.map(([groupName, entries]) => (
          <Group key={groupName} title={groupName}>
            {entries.map((s) => (
              <SkillRow
                key={s.id}
                entry={s}
                selected={selected.has(s.id)}
                onSelect={onSelect}
                multi={multi}
              />
            ))}
          </Group>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-border-soft bg-surface-muted/40 px-3 py-1.5 text-[11px] text-tertiary">
        <span className="inline-flex items-center gap-1">
          <Sparkles className="h-3 w-3 text-accent" strokeWidth={2.2} /> Skills
        </span>
        <span className="tabular-nums">
          {filtered.length} of {skills.length}
        </span>
      </div>
    </div>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-1.5 last:mb-0">
      <div className="px-3 py-1 text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary">
        {title}
      </div>
      <div className="flex flex-col">{children}</div>
    </div>
  );
}

function SkillRow({
  entry,
  selected,
  multi,
  onSelect,
}: {
  entry: SkillEntry;
  selected: boolean;
  multi: boolean;
  onSelect?: (id: string) => void;
}) {
  return (
    <button
      type="button"
      disabled={entry.disabled}
      onClick={() => onSelect?.(entry.id)}
      aria-pressed={multi ? selected : undefined}
      // No colour transition on option rows: the highlight moves instantly,
      // menu-style, so pointer and keyboard traversal feel equally crisp.
      className={cn(
        "flex w-full items-start gap-2.5 px-3 py-1.5 text-left outline-none hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:opacity-50",
        selected && !multi && "bg-accent-soft",
      )}
    >
      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-sm bg-surface-muted text-icon-muted [&_svg]:h-3 [&_svg]:w-3">
        {entry.icon ?? <Sparkles strokeWidth={2.2} />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[12px] font-medium text-primary">
            {entry.name}
          </span>
          {entry.shortcut && (
            <kbd className="rounded-sm border border-border-soft bg-surface-muted px-1 py-0.5 font-mono text-[9px] leading-none text-tertiary">
              {entry.shortcut}
            </kbd>
          )}
        </span>
        {entry.description && (
          <span className="truncate text-[11px] leading-4 text-tertiary">
            {entry.description}
          </span>
        )}
      </span>
      {selected && (
        <Check
          className="mt-1 h-3.5 w-3.5 shrink-0 text-accent"
          strokeWidth={2.4}
        />
      )}
    </button>
  );
}
