import * as React from "react";
import {
  CheckCircle2,
  GitFork,
  Lock,
  RotateCcw,
  Unlock,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type DependencyKind =
  | "blocked-by"
  | "unlocks"
  | "parallel"
  | "retry"
  | "approval";

interface KindMeta {
  label: string;
  Icon: LucideIcon;
  tone: string;
}

const KIND_META: Record<DependencyKind, KindMeta> = {
  "blocked-by": { label: "Blocked by", Icon: Lock, tone: "text-danger-strong" },
  unlocks: { label: "Unlocks", Icon: Unlock, tone: "text-success-strong" },
  parallel: { label: "Parallel", Icon: GitFork, tone: "text-accent" },
  retry: { label: "Retry path", Icon: RotateCcw, tone: "text-warning-fg" },
  approval: { label: "Human approval", Icon: UserCheck, tone: "text-accent" },
};

export interface DependencyEdge {
  id: string;
  kind: DependencyKind;
  /** The related task's short label. */
  task: string;
  /** Optional id / handle for the related task. */
  taskId?: string;
}

export interface DependencyGraphMiniProps {
  /** The task this mini-graph is centred on. */
  current: { task: string; taskId?: string };
  edges: DependencyEdge[];
  className?: string;
}

function EdgeRow({ edge }: { edge: DependencyEdge }) {
  const meta = KIND_META[edge.kind];
  const Icon = meta.Icon;
  return (
    <div className="flex items-center gap-2">
      <span className={cn("inline-flex w-[108px] shrink-0 items-center gap-1.5", meta.tone)}>
        <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
        <span className="text-[10px] font-medium uppercase tracking-[0.04em]">
          {meta.label}
        </span>
      </span>
      <span className="h-px flex-1 bg-border-soft" />
      <span className="inline-flex min-w-0 items-center gap-1.5 rounded-md border border-border-soft bg-surface px-2 py-1">
        <span className="truncate text-[11px] font-medium text-primary">
          {edge.task}
        </span>
        {edge.taskId && (
          <span className="shrink-0 font-mono text-[10px] text-tertiary">
            {edge.taskId}
          </span>
        )}
      </span>
    </div>
  );
}

/**
 * A small dependency view centred on one task. It does not attempt a full
 * graph layout — it lists typed edges (blocked-by, unlocks, parallel, retry,
 * human approval) radiating from the focused node, which reads well in the
 * narrow rails these task surfaces live in.
 */
export function DependencyGraphMini({
  current,
  edges,
  className,
}: DependencyGraphMiniProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-lg border border-border-soft bg-surface p-3",
        className,
      )}
    >
      <div className="flex items-center gap-1.5 self-center rounded-md bg-accent-soft px-2.5 py-1">
        <CheckCircle2 className="h-3.5 w-3.5 text-accent" strokeWidth={1.8} />
        <span className="text-[12px] font-semibold text-primary">{current.task}</span>
        {current.taskId && (
          <span className="font-mono text-[10px] text-accent">{current.taskId}</span>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        {edges.map((edge) => (
          <EdgeRow key={edge.id} edge={edge} />
        ))}
      </div>
    </div>
  );
}
