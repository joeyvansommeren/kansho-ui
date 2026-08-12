import {
  Boxes,
  Bug,
  FileSearch,
  GitPullRequest,
  MessageSquare,
  Sparkles,
  Terminal,
} from "lucide-react";
import type { AgentSession } from "./workspace-types";
import type {
  RuntimeFileChange,
  RuntimeProcess,
  RuntimeReviewState,
} from "./runtime-process-list";
import type {
  RuntimeContextSource,
  RuntimeFileAccess,
  RuntimeMemoryItem,
} from "./runtime-files-context-list";
import type { GeneratedFileCardProps } from "@/components/sandbox/generated-file-card";
import type { TerminalLine } from "@/components/sandbox/terminal";

/** Demo session list shared across the workspace docs and sample routes. */
export const DEMO_SESSIONS: AgentSession[] = [
  {
    id: "s-001",
    title: "Compact the audit log writer",
    workspace: "agent-platform",
    time: "now",
    icon: GitPullRequest,
    running: true,
  },
  {
    id: "s-002",
    title: "Fix flaky session-token test",
    workspace: "agent-platform",
    time: "4m",
    icon: Bug,
    unread: 2,
  },
  {
    id: "s-003",
    title: "Draft the onboarding email",
    workspace: "growth",
    time: "1h",
    icon: MessageSquare,
  },
  {
    id: "s-004",
    title: "Research vector store options",
    workspace: "research",
    time: "Mon",
    icon: FileSearch,
  },
];

/**
 * Demo launcher sessions for the Session Overview shell (Shell 4). Covers all
 * five lifecycle states the launcher must show: pinned, running, recent,
 * failed, archived.
 */
export const DEMO_LAUNCHER_SESSIONS: AgentSession[] = [
  {
    id: "l-001",
    title: "Migrate billing to usage-based plans",
    workspace: "agent-platform",
    time: "2d",
    icon: Sparkles,
    status: "recent",
    pinned: true,
  },
  {
    id: "l-002",
    title: "Compact the audit log writer",
    workspace: "agent-platform",
    time: "now",
    icon: GitPullRequest,
    status: "running",
  },
  {
    id: "l-003",
    title: "Fix flaky session-token test",
    workspace: "agent-platform",
    time: "12m",
    icon: Bug,
    status: "recent",
  },
  {
    id: "l-004",
    title: "Index the design-system docs",
    workspace: "research",
    time: "1h",
    icon: Boxes,
    status: "recent",
  },
  {
    id: "l-005",
    title: "Deploy staging from feature branch",
    workspace: "infra",
    time: "3h",
    icon: Terminal,
    status: "failed",
  },
  {
    id: "l-006",
    title: "Draft Q1 launch announcement",
    workspace: "growth",
    time: "Mon",
    icon: MessageSquare,
    status: "archived",
  },
];

export const DEMO_LAST_TURN_CHANGES: RuntimeFileChange[] = [
  { path: "src/audit/writer.ts", kind: "modified", delta: "+48 −12" },
  { path: "src/audit/batch.ts", kind: "added", delta: "+96" },
  { path: "src/audit/legacy.ts", kind: "removed", delta: "−210" },
];

export const DEMO_ACTIVE_PROCESSES: RuntimeProcess[] = [
  { id: "p-1", label: "bun test src/audit", status: "running", meta: "0:14" },
];

export const DEMO_COMPLETED_RUNS: RuntimeProcess[] = [
  { id: "r-1", label: "read_file src/audit/writer.ts", status: "success", meta: "120ms" },
  { id: "r-2", label: "grep \"flushBatch\"", status: "success", meta: "80ms" },
  { id: "r-3", label: "apply_patch writer.ts", status: "success", meta: "1.8s" },
];

export const DEMO_REVIEW: RuntimeReviewState = {
  label: "Ready for review",
  status: "pending",
  hint: "3 files changed · awaiting your approval",
};

export const DEMO_FILES_ACCESSED: RuntimeFileAccess[] = [
  { path: "src/audit/writer.ts", kind: "read" },
  { path: "src/audit/writer.ts", kind: "written" },
  { path: "src/audit/batch.ts", kind: "written" },
];

export const DEMO_CONTEXT_SOURCES: RuntimeContextSource[] = [
  { label: "ADR-014 — audit log retention", detail: "docs", kind: "file" },
  { label: "postgres.org/docs/COPY", detail: "docs", kind: "url" },
];

export const DEMO_MEMORY_RETRIEVED: RuntimeMemoryItem[] = [
  {
    fact: "Audit writes must batch in groups of 100 to stay under the WAL limit.",
    scope: "project",
    relevance: "0.92",
  },
];

export const DEMO_ARTIFACTS: GeneratedFileCardProps[] = [
  { name: "audit-batch.diff", path: "src/audit/batch.ts", status: "ready", delta: "+96 lines" },
  { name: "bench-report.md", path: "reports/bench-report.md", status: "ready", size: "3.2 KB" },
];

export const DEMO_TERMINAL_LINES: TerminalLine[] = [
  { kind: "prompt", text: "$ bun test src/audit" },
  { kind: "stdout", text: "✓ writer flushes in batches of 100 (12ms)" },
  { kind: "stdout", text: "✓ writer drops legacy single-row path (8ms)" },
  { kind: "stdout", text: "2 pass  0 fail  142 expect() calls" },
  { kind: "system", text: "Ran 2 tests across 1 file. [1.84s]" },
];

export const DEMO_TERMINAL_HISTORY: string[] = [
  "bun install",
  "bun test src/audit",
  "git diff --stat",
];
