"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SearchInput } from "@/components/inputs/search-input";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/playground/playground-shell";
import { cn } from "@/lib/utils";
import type {
  CatalogEntry,
  CatalogFamily,
  ComponentCatalog,
} from "@/lib/component-catalog";

/**
 * Searchable directory of the whole component inventory. Every family stays
 * on one page (an A-Z-index-style catalogue: scannable top-to-bottom, ⌘F
 * still works) with a live filter on top. Search matches name, exports,
 * description, and family; "/" focuses the field; Enter opens the top match.
 */

function familyLabel(key: string): string {
  if (key === "ui") return "UI";
  const words = key.replace(/-/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function sourceLabel(sourcePath: string): string {
  const stem = sourcePath.split("/").at(-1)?.replace(/\.tsx?$/, "") ?? sourcePath;
  return stem
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** Relevance: name > exports > description. 0 = no match. */
function score(entry: CatalogEntry, query: string): number {
  if (!query) return 1;
  const name = `${entry.name} ${entry.stem}`.toLowerCase();
  if (name.includes(query)) return 3;
  if (entry.exports.some((e) => e.toLowerCase().includes(query))) return 2;
  if (entry.description.toLowerCase().includes(query)) return 1;
  return 0;
}

export function ComponentDirectory({ catalog }: { catalog: ComponentCatalog }) {
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState("");
  const [family, setFamily] = React.useState<string | null>(null);
  const deferredQuery = React.useDeferredValue(query.trim().toLowerCase());

  // "/" focuses search from anywhere on the page (unless already typing).
  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Per-family match counts under the current query, independent of the
  // active scope — the chips show what clicking them would yield.
  const familyMatches = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const f of catalog.families) {
      counts.set(
        f.key,
        f.entries.filter((entry) => score(entry, deferredQuery) > 0).length,
      );
    }
    return counts;
  }, [catalog.families, deferredQuery]);

  const filtered = React.useMemo(() => {
    const scoped = family
      ? catalog.families.filter((f) => f.key === family)
      : catalog.families;
    return scoped
      .map((f) => {
        const entries = f.entries
          .map((entry) => ({ entry, rank: score(entry, deferredQuery) }))
          .filter(({ rank }) => rank > 0)
          .sort((a, b) => b.rank - a.rank)
          .map(({ entry }) => entry);
        return { ...f, entries };
      })
      .filter((f) => f.entries.length > 0);
  }, [catalog.families, family, deferredQuery]);

  const matchCount = filtered.reduce((n, f) => n + f.entries.length, 0);
  const globalMatchCount = [...familyMatches.values()].reduce((a, b) => a + b, 0);
  const searching = deferredQuery.length > 0;
  const firstMatch = searching ? filtered[0]?.entries[0] : undefined;

  const clear = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <div>
      {/* Toolbar sticks just below the 44px shell header; same translucent
          canvas material so content scrolls under it. */}
      <div className="sticky top-11 z-20 -mx-2 mb-6 bg-canvas/85 px-2 pb-3 pt-2 backdrop-blur">
        <div className="flex items-center gap-3">
          <SearchInput
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onClear={clear}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                if (query) clear();
                else event.currentTarget.blur();
              }
              if (event.key === "Enter" && firstMatch?.href) {
                router.push(firstMatch.href);
              }
            }}
            placeholder={`Search ${catalog.sourceCount} catalogue sources…`}
            // Distinct from the docs rail's "Search components" field, so
            // the two are tellable apart in the accessibility tree.
            aria-label="Search component inventory"
            shortcutHint="/"
            className="w-full max-w-[420px]"
          />
          <p
            aria-live="polite"
            className="shrink-0 text-[12px] tabular-nums text-tertiary"
          >
            {searching || family
              ? `${matchCount} of ${catalog.sourceCount}`
              : `${catalog.componentCount} components · ${catalog.supportingSourceCount} supporting sources · ${catalog.familyCount} families`}
          </p>
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Filter by family">
          <FamilyChip
            label="All"
            active={family === null}
            onClick={() => setFamily(null)}
          />
          {catalog.families.map((f) => {
            const matches = familyMatches.get(f.key) ?? 0;
            return (
              <FamilyChip
                key={f.key}
                label={familyLabel(f.key)}
                count={searching ? matches : f.entries.length}
                active={family === f.key}
                // A chip with nothing behind it is a dead end while
                // searching — dim and disable it (unless it's the active
                // scope, which must stay un-toggleable).
                disabled={searching && matches === 0 && family !== f.key}
                onClick={() => setFamily(family === f.key ? null : f.key)}
              />
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-border-soft bg-surface px-4 py-10 text-center">
          <p className="text-[13px] font-medium text-primary">
            No components match &ldquo;{query.trim()}&rdquo;
            {family ? ` in ${familyLabel(family)}` : ""}
          </p>
          <p className="mt-1 text-[12px] text-secondary">
            {family && globalMatchCount > 0
              ? `${globalMatchCount} ${globalMatchCount === 1 ? "match" : "matches"} in other families.`
              : "Try a component name, an export, or a description keyword."}
          </p>
          {family && globalMatchCount > 0 ? (
            <Button
              variant="ghost"
              size="xs"
              className="mt-3"
              onClick={() => setFamily(null)}
            >
              Search all families
            </Button>
          ) : (
            <Button variant="ghost" size="xs" className="mt-3" onClick={clear}>
              Clear search
            </Button>
          )}
        </div>
      ) : (
        filtered.map((f) => <FamilySection key={f.key} family={f} />)
      )}
    </div>
  );
}

function FamilyChip({
  label,
  count,
  active,
  disabled = false,
  onClick,
}: {
  label: string;
  count?: number;
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent/50",
        active
          ? "border-border-default bg-surface-hover text-primary"
          : "border-border-soft bg-surface text-secondary hover:bg-surface-hover hover:text-primary",
        disabled && "opacity-45 hover:bg-surface hover:text-secondary",
      )}
    >
      {label}
      {count !== undefined && (
        <span className={cn("tabular-nums", active ? "text-secondary" : "text-tertiary")}>
          {count}
        </span>
      )}
    </button>
  );
}

function FamilySection({ family }: { family: CatalogFamily }) {
  return (
    <Section
      title={familyLabel(family.key)}
      hint={`${family.theme} · ${family.entries.length}`}
      className="mb-8"
    >
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {family.entries.map((entry) => (
          <li key={entry.stem} className="min-w-0">
            <EntryCard entry={entry} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function EntryCard({ entry }: { entry: CatalogEntry }) {
  const body = (
    <>
      <span className="flex items-baseline justify-between gap-2">
        <span
          className={cn(
            "truncate text-[13px] font-medium",
            entry.href ? "text-primary" : "text-secondary",
          )}
        >
          {entry.name}
        </span>
        {entry.classification === "supporting" ? (
          <span
            className="shrink-0 text-[11px] text-tertiary"
            title={entry.ownerSourcePath ?? undefined}
          >
            supports {sourceLabel(entry.ownerSourcePath ?? "")}
          </span>
        ) : entry.demoSlug ? (
          <span className="shrink-0 text-[11px] text-tertiary">
            in {familyLabel(entry.demoSlug)}
          </span>
        ) : null}
        {!entry.href && (
          <span className="shrink-0 text-[11px] text-tertiary">source only</span>
        )}
      </span>
      <span className="line-clamp-2 text-[12px] leading-4 text-secondary">
        {entry.description}
      </span>
      <span className="truncate font-mono text-[11px] text-tertiary">
        {entry.sourcePath.replace(/^components\//, "")}
      </span>
    </>
  );

  const cardClass =
    "flex h-full flex-col gap-1 rounded-lg border border-border-soft bg-surface px-3 py-2.5";

  if (!entry.href) {
    return <div className={cardClass}>{body}</div>;
  }
  return (
    <Link
      href={entry.href}
      className={cn(
        cardClass,
        "outline-none transition-colors duration-150 hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50",
      )}
    >
      {body}
    </Link>
  );
}
