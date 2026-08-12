"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, SlidersHorizontal, X } from "lucide-react";
import {
  ActionModal,
  ActionModalBody,
  ActionModalFooter,
} from "@/components/action-modals/action-modal";
import { DocumentGlyph, type DocumentGlyphKind } from "@/components/action-modals/document-glyph";
import {
  TabsBar,
  TabsBarSubtabs,
  type SourceTab,
} from "@/components/action-modals/tabs-bar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { IconButton } from "@/components/ui/icon-button";
import { SearchInput } from "@/components/inputs/search-input";
import { cn } from "@/lib/utils";

export type KnowledgeAttachRow = {
  kind: DocumentGlyphKind;
  label: string;
  muted?: boolean;
};
type Row = KnowledgeAttachRow;

const BASE_ROWS: Row[] = [
  { kind: "stack", label: "Non-Disclosure Agreement Playbook" },
  { kind: "stack", label: "DPA (Data Provider-favorable)" },
  { kind: "doc", label: "Strict NDA (Discloser Favorable)" },
  { kind: "stack", label: "SaaS Vendor Agreement (Vendor-favorable)" },
  { kind: "lock", label: "Consulting Agreement (Standard)" },
  { kind: "stack", label: "SaaS Sales Agreement (Buyer-favorable)" },
  { kind: "stack", label: "Mutual NDA (Recipient-favorable)" },
  { kind: "people", label: "SaaS Master Agreement (Pro-Vendor)" },
  { kind: "lock", label: "GDPR Data Processing Addendum", muted: true },
  { kind: "stack", label: "Termination Notice (For Cause)", muted: true },
];

const LONG_LIST_ROWS: Row[] = [
  { kind: "doc", label: "Security Questionnaire Responses" },
  { kind: "stack", label: "Enterprise Procurement Checklist" },
  { kind: "people", label: "Customer Reference Call Notes" },
  { kind: "lock", label: "Sensitive Data Handling Addendum" },
  { kind: "stack", label: "Subprocessor Review Playbook" },
  { kind: "doc", label: "Implementation Services Statement of Work" },
  { kind: "stack", label: "Renewal Negotiation Guide" },
  { kind: "people", label: "Legal Escalation Roster" },
  { kind: "doc", label: "Beta Program Participation Terms" },
  { kind: "stack", label: "Partner Reseller Agreement" },
  { kind: "lock", label: "Incident Disclosure Template" },
  { kind: "doc", label: "Data Retention Exception Memo" },
  { kind: "stack", label: "Information Security Exhibit" },
  { kind: "people", label: "Account Team Handoff Notes" },
  { kind: "doc", label: "Acceptable Use Policy Redlines" },
  { kind: "stack", label: "Managed Services Order Form" },
  { kind: "doc", label: "AI Feature Disclosure Language" },
  { kind: "lock", label: "Privileged Access Review Notes", muted: true },
  { kind: "stack", label: "Contract Approval Matrix" },
  { kind: "doc", label: "Support SLA Exception Request" },
  { kind: "people", label: "Executive Sponsor Brief" },
  { kind: "stack", label: "Vendor Security Assessment" },
];

const ROWS: Row[] = [...BASE_ROWS, ...LONG_LIST_ROWS];

/* 28px breadcrumb pager buttons: extend the hit area vertically toward a
   40px effective target (horizontal stays put — the pair sits 2px apart and
   hit areas must never overlap). press-feedback per the §16 button
   exception; transform joins the transition list so the press eases. */
const NAV_ICON_BUTTON =
  "press-feedback relative transition-[background-color,color,transform] before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-['']";

const SUBTABS = [
  { id: "recent", label: "Recent" },
  { id: "private", label: "Private" },
  { id: "team", label: "Team" },
  { id: "ruli", label: "Ruli" },
] as const;

interface KnowledgeAttachModalProps {
  open?: boolean;
  className?: string;
  onClose?: () => void;
  /** Override the demo knowledge rows (defaults to the legal-playbook set). */
  rows?: KnowledgeAttachRow[];
  /** Override the scope subtabs (defaults to Recent/Private/Team/Ruli). */
  subtabs?: readonly { id: string; label: string }[];
  /** Trailing breadcrumb segment in the body header (defaults to "Playbook"). */
  breadcrumb?: string;
}

export function KnowledgeAttachModal({
  open = true,
  className,
  onClose,
  rows = ROWS,
  subtabs = SUBTABS,
  breadcrumb = "Playbook",
}: KnowledgeAttachModalProps) {
  const [tab, setTab] = React.useState<SourceTab>("knowledge");
  const [subtab, setSubtab] = React.useState<string>(
    subtabs[0]?.id ?? "recent",
  );
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");

  const closeSearch = React.useCallback(() => {
    setSearchOpen(false);
    setQuery("");
  }, []);

  const toggle = (label: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => row.label.toLowerCase().includes(q));
  }, [query, rows]);

  const showResults = searchOpen && query.trim().length > 0;
  const noResults = showResults && filtered.length === 0;

  return (
    <ActionModal
      open={open}
      onClose={onClose}
      title="Attach knowledge"
      className={cn("h-[548px]", className)}
    >
      {searchOpen ? (
        <SearchHeader
          query={query}
          onQueryChange={setQuery}
          onClose={closeSearch}
        />
      ) : (
        <TabsBar
          active={tab}
          onChange={setTab}
          onClose={onClose}
          onSearchClick={() => setSearchOpen(true)}
        />
      )}

      <ActionModalBody
        id={`${tab}-panel`}
        role="tabpanel"
        aria-label={searchOpen ? "Knowledge search results" : undefined}
        aria-labelledby={searchOpen ? undefined : `${tab}-tab`}
        className="px-3 pt-2.5"
      >
        {!searchOpen && (
          <div className="flex h-7 items-center justify-between text-[12px] font-medium leading-4 text-tertiary">
            <span>
              Knowledge{" "}
              <span aria-hidden="true" className="text-disabled">
                /
              </span>{" "}
              <span className="text-primary">{breadcrumb}</span>
            </span>
            <span className="-mr-1 flex items-center gap-0.5">
              <IconButton aria-label="Previous" className={cn("h-7 w-7", NAV_ICON_BUTTON)}>
                <ArrowLeft />
              </IconButton>
              <IconButton aria-label="Next" className={cn("h-7 w-7", NAV_ICON_BUTTON)}>
                <ArrowRight />
              </IconButton>
            </span>
          </div>
        )}

        {!showResults && (
          <TabsBarSubtabs
            active={subtab}
            tabs={subtabs}
            onChange={setSubtab}
            aria-label="Knowledge scope"
            className="mt-1"
          />
        )}

        {noResults ? (
          <div className="flex flex-1 items-center justify-center pb-8 text-[13px] text-tertiary">
            No results for &ldquo;{query.trim()}&rdquo;
          </div>
        ) : (
          <div className="mt-2 flex flex-col gap-px pb-3">
            {filtered.map((row, index) => {
              const checked = selected.has(row.label);
              return (
                <label
                  key={row.label}
                  aria-disabled={row.muted || undefined}
                  // One-shot entrance, staggered 30ms per row, capped at 6 rows
                  // (reduced-motion collapses it via the global utility rule).
                  style={{ animationDelay: `${Math.min(index, 5) * 30}ms` }}
                  className={cn(
                    "group/row animate-enter-up flex h-8 items-center gap-2 rounded-md px-1.5 transition-colors duration-150",
                    row.muted
                      ? "cursor-not-allowed opacity-50"
                      : "cursor-pointer hover:bg-surface-hover",
                    // Selection is semantic — the row binds the accent-soft tint
                    // and keeps it under hover (colour-only feedback, §21).
                    checked && "bg-accent-soft hover:bg-accent-soft",
                  )}
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={() => toggle(row.label)}
                    disabled={row.muted}
                    aria-label={row.label}
                  />
                  <DocumentGlyph kind={row.kind} />
                  <span className="truncate text-[13px] font-medium leading-[18px] text-primary">
                    {row.label}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </ActionModalBody>

      <ActionModalFooter>
        <button
          type="button"
          aria-label="Filter"
          className="press-feedback inline-grid h-8 w-8 shrink-0 place-items-center rounded-md border border-border-soft bg-surface-hover text-icon-muted outline-none hover:bg-surface-muted hover:text-icon focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.8} />
        </button>
        <Button className="press-feedback flex-1" disabled={selected.size === 0}>
          {selected.size > 0 ? <><span>Attach</span> <span className="tabular-nums">({selected.size})</span></> : "Attach"}
        </Button>
      </ActionModalFooter>
    </ActionModal>
  );
}

function SearchHeader({
  query,
  onQueryChange,
  onClose,
}: {
  query: string;
  onQueryChange: (next: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center gap-2 border-b border-border-soft px-3 py-2.5">
      <SearchInput
        aria-label="Search knowledge"
        autoFocus
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        onClear={() => onQueryChange("")}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            onClose();
          }
        }}
        placeholder="Search your playbook..."
        shortcutHint="ESC"
        className="h-8 flex-1 border-0 bg-surface-muted px-3 text-[14px] focus-within:border-transparent focus-within:ring-accent/50"
      />
      <IconButton
        aria-label="Close search"
        onClick={onClose}
        className="press-feedback relative h-8 w-8 rounded-md transition-[background-color,color,transform] before:absolute before:inset-x-0 before:-inset-y-1 before:content-['']"
      >
        <X />
      </IconButton>
    </div>
  );
}
