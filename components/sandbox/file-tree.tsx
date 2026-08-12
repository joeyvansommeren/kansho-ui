"use client";

import * as React from "react";
import {
  ChevronRight,
  File,
  FileCode2,
  FileText,
  Folder,
  FolderOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type FileNodeKind = "folder" | "file";
export type FileBadge = "modified" | "added" | "removed" | "conflict" | "ignored";

export interface FileNode {
  id: string;
  name: string;
  kind: FileNodeKind;
  children?: FileNode[];
  /** Path extension hint used to pick the file icon. */
  language?: "ts" | "tsx" | "md" | "json" | "txt" | "css" | "sql";
  badge?: FileBadge;
  /** When set, the tree starts with this node expanded. */
  defaultOpen?: boolean;
  /** Inline hint shown to the right of the row — e.g. line delta "+12 −2". */
  hint?: string;
}

export interface FileTreeProps {
  nodes: FileNode[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  density?: "comfortable" | "compact";
  className?: string;
  /** Optional caption / search slot. */
  toolbar?: React.ReactNode;
}

const BADGE_TONE: Record<FileBadge, string> = {
  modified: "text-warning-fg",
  added: "text-success-strong",
  removed: "text-danger-strong",
  conflict: "text-danger-strong",
  ignored: "text-disabled",
};

const BADGE_GLYPH: Record<FileBadge, string> = {
  modified: "M",
  added: "+",
  removed: "−",
  conflict: "!",
  ignored: "·",
};

const FILE_ICON_MAP: Partial<Record<NonNullable<FileNode["language"]>, React.ComponentType<{ className?: string; strokeWidth?: number }>>> = {
  ts: FileCode2,
  tsx: FileCode2,
  json: FileCode2,
  css: FileCode2,
  sql: FileCode2,
  md: FileText,
  txt: FileText,
};

function Row({
  node,
  depth,
  selectedId,
  onSelect,
  density,
}: {
  node: FileNode;
  depth: number;
  selectedId?: string;
  onSelect?: (id: string) => void;
  density: "comfortable" | "compact";
}) {
  const [open, setOpen] = React.useState(node.defaultOpen ?? depth < 1);
  const selected = selectedId === node.id;
  const pad = density === "compact" ? "py-0.5" : "py-1";
  const folderIcon = open ? FolderOpen : Folder;
  const fileIcon = (node.language ? FILE_ICON_MAP[node.language] : undefined) ?? File;
  const Icon = node.kind === "folder" ? folderIcon : fileIcon;
  const interactive = node.kind === "folder" || !!onSelect;
  const rowClassName = cn(
    // Selection is semantic — it binds the alpha-encoded accent-soft token
    // rather than an improvised accent/opacity tint.
    "group flex w-full items-center gap-1 rounded-md px-1.5 text-left text-[12px] outline-none transition-colors",
    interactive && "hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50",
    pad,
    selected ? "bg-accent-soft text-primary" : "text-secondary",
  );
  const rowContent = (
    <>
      <span className="inline-grid h-3 w-3 shrink-0 place-items-center text-tertiary">
        {node.kind === "folder" ? (
          <ChevronRight
            className={cn(
              "h-3 w-3 transition-transform duration-200 ease-in-out-strong",
              open && "rotate-90",
            )}
            strokeWidth={2}
          />
        ) : null}
      </span>
      <Icon
        className={cn(
          "h-3.5 w-3.5 shrink-0",
          node.kind === "folder" ? "text-icon-muted" : "text-tertiary",
        )}
        strokeWidth={1.8}
      />
      <span className="truncate">{node.name}</span>
      {node.hint && (
        <span className="ml-auto shrink-0 font-mono text-[10px] tabular-nums text-tertiary">
          {node.hint}
        </span>
      )}
      {node.badge && (
        <span
          className={cn(
            "ml-1 inline-grid h-4 w-4 shrink-0 place-items-center rounded-sm font-mono text-[10px] font-semibold",
            BADGE_TONE[node.badge],
          )}
        >
          <span aria-hidden="true">{BADGE_GLYPH[node.badge]}</span>
          <span className="sr-only">{node.badge}</span>
        </span>
      )}
    </>
  );
  const treeItemProps = {
    role: "treeitem" as const,
    "aria-level": depth + 1,
    "aria-selected": selected,
    "aria-current": selected ? ("true" as const) : undefined,
    "aria-expanded": node.kind === "folder" ? open : undefined,
    className: rowClassName,
    style: { paddingLeft: 6 + depth * 14 },
  };

  return (
    <li>
      {interactive ? (
        <button
          type="button"
          onClick={() => {
            if (node.kind === "folder") setOpen((value) => !value);
            onSelect?.(node.id);
          }}
          {...treeItemProps}
        >
          {rowContent}
        </button>
      ) : (
        <div {...treeItemProps}>{rowContent}</div>
      )}
      {node.kind === "folder" && open && node.children && (
        // Children unmount on collapse, so the expand is enter-only — a 4px
        // rise + fade; reduced motion neutralises it globally.
        <ul role="group" className="animate-enter-up flex flex-col">
          {node.children.map((c) => (
            <Row
              key={c.id}
              node={c}
              depth={depth + 1}
              selectedId={selectedId}
              onSelect={onSelect}
              density={density}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function FileTree({
  nodes,
  selectedId,
  onSelect,
  density = "comfortable",
  className,
  toolbar,
}: FileTreeProps) {
  return (
    <aside
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-border-soft bg-surface text-[12px]",
        className,
      )}
    >
      {toolbar && (
        <header className="border-b border-border-soft bg-surface-muted px-3 py-1.5">
          {toolbar}
        </header>
      )}
      <ul role="tree" className="flex flex-col overflow-y-auto p-1">
        {nodes.map((n) => (
          <Row
            key={n.id}
            node={n}
            depth={0}
            selectedId={selectedId}
            onSelect={onSelect}
            density={density}
          />
        ))}
      </ul>
    </aside>
  );
}
