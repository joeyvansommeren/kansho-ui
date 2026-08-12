import * as React from "react";
import {
  Brain,
  FileDown,
  FileUp,
  Globe,
  Inbox,
  Link2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  GeneratedFileCard,
  type GeneratedFileCardProps,
} from "@/components/sandbox/generated-file-card";
import { EmptyState } from "@/components/shell/empty-state";
import { RuntimeSection } from "./runtime-section";

export type FileAccessKind = "read" | "written";

export interface RuntimeFileAccess {
  path: string;
  kind: FileAccessKind;
}

export type ContextSourceKind = "file" | "url" | "link";

export interface RuntimeContextSource {
  label: string;
  detail?: string;
  kind?: ContextSourceKind;
}

export interface RuntimeMemoryItem {
  fact: string;
  scope?: string;
  /** Relevance score, e.g. "0.92". */
  relevance?: string;
}

export interface RuntimeFilesContextListProps {
  filesAccessed?: RuntimeFileAccess[];
  contextSources?: RuntimeContextSource[];
  memoryRetrieved?: RuntimeMemoryItem[];
  artifacts?: GeneratedFileCardProps[];
  className?: string;
}

const ACCESS_ICON: Record<FileAccessKind, LucideIcon> = {
  read: FileDown,
  written: FileUp,
};

const SOURCE_ICON: Record<ContextSourceKind, LucideIcon> = {
  file: FileDown,
  url: Globe,
  link: Link2,
};

/**
 * `Files/context` tab content: files read/written, context sources, memory
 * retrieved for the current answer, and artifact previews.
 */
export function RuntimeFilesContextList({
  filesAccessed,
  contextSources,
  memoryRetrieved,
  artifacts,
  className,
}: RuntimeFilesContextListProps) {
  const isEmpty =
    !filesAccessed?.length &&
    !contextSources?.length &&
    !memoryRetrieved?.length &&
    !artifacts?.length;

  if (isEmpty) {
    return (
      <EmptyState
        icon={Inbox}
        title="No context yet"
        description="Files, sources, and retrieved memory will appear here."
        density="panel"
        className="h-full justify-center"
      />
    );
  }

  return (
    <div className={cn("divide-y divide-border-soft", className)}>
      {filesAccessed && filesAccessed.length > 0 && (
        <RuntimeSection title="Files" count={filesAccessed.length}>
          {filesAccessed.map((file) => {
            const Icon = ACCESS_ICON[file.kind];
            return (
              <div
                key={`${file.kind}-${file.path}`}
                className="flex items-center gap-2 rounded-md px-1 py-1"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-icon-muted" strokeWidth={1.8} />
                <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-secondary">
                  {file.path}
                </span>
                <span className="shrink-0 text-[10px] uppercase tracking-[0.06em] text-tertiary">
                  {file.kind}
                </span>
              </div>
            );
          })}
        </RuntimeSection>
      )}

      {contextSources && contextSources.length > 0 && (
        <RuntimeSection title="Context sources" count={contextSources.length}>
          {contextSources.map((source) => {
            const Icon = SOURCE_ICON[source.kind ?? "file"];
            return (
              <div
                key={source.label}
                className="flex items-center gap-2 rounded-md border border-border-soft bg-surface px-2.5 py-1.5"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-icon-muted" strokeWidth={1.8} />
                <span className="min-w-0 flex-1 truncate text-[12px] text-secondary">
                  {source.label}
                </span>
                {source.detail && (
                  <span className="shrink-0 text-[11px] text-tertiary">
                    {source.detail}
                  </span>
                )}
              </div>
            );
          })}
        </RuntimeSection>
      )}

      {memoryRetrieved && memoryRetrieved.length > 0 && (
        <RuntimeSection title="Memory retrieved" count={memoryRetrieved.length}>
          {memoryRetrieved.map((item) => (
            <div
              key={item.fact}
              className="rounded-md border border-border-soft bg-surface px-2.5 py-2"
            >
              <div className="flex items-start gap-2">
                <Brain className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.8} />
                <span className="min-w-0 flex-1 text-[12px] leading-[17px] text-secondary">
                  {item.fact}
                </span>
              </div>
              {(item.scope || item.relevance) && (
                <div className="mt-1.5 flex items-center gap-2 pl-[22px] text-[10px] text-tertiary">
                  {item.scope && (
                    <span className="rounded-full bg-surface-muted px-1.5 py-0.5 font-medium uppercase tracking-[0.06em]">
                      {item.scope}
                    </span>
                  )}
                  {item.relevance && (
                    <span className="tabular-nums">relevance {item.relevance}</span>
                  )}
                </div>
              )}
            </div>
          ))}
        </RuntimeSection>
      )}

      {artifacts && artifacts.length > 0 && (
        <RuntimeSection title="Artifacts" count={artifacts.length}>
          {artifacts.map((artifact) => (
            <GeneratedFileCard key={artifact.name} {...artifact} />
          ))}
        </RuntimeSection>
      )}
    </div>
  );
}
