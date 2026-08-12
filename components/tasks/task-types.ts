import type { StatusType } from "@/components/agent/status-types";

/**
 * The task / artifact / checkpoint families carry richer lifecycle vocabularies
 * than the shared six-value `StatusType`. Following the agent family's
 * `status-types` + `status-meta` pattern, each vocabulary is declared once here
 * and mapped down to a shared pill tone so the whole kit speaks one colour
 * language — one status vocabulary, many presentations.
 */

export type TaskState =
  | "new"
  | "accepted"
  | "in-progress"
  | "awaiting-input"
  | "waiting-dependency"
  | "polling"
  | "reconnecting"
  | "complete"
  | "failed"
  | "cancelled";

export type ArtifactState =
  | "generating"
  | "ready"
  | "partial"
  | "stale"
  | "rejected"
  | "replaced";

export type CheckpointState =
  | "available"
  | "replaying"
  | "forked"
  | "branch-abandoned"
  | "branch-accepted";

interface StateMeta {
  label: string;
  /** Maps to the shared StatusPill tone vocabulary. */
  pill: StatusType;
}

export const TASK_META: Record<TaskState, StateMeta> = {
  new: { label: "New", pill: "pending" },
  accepted: { label: "Accepted", pill: "pending" },
  "in-progress": { label: "In progress", pill: "running" },
  "awaiting-input": { label: "Awaiting input", pill: "paused" },
  "waiting-dependency": { label: "Waiting on dependency", pill: "paused" },
  polling: { label: "Polling", pill: "running" },
  reconnecting: { label: "Reconnecting", pill: "running" },
  complete: { label: "Complete", pill: "success" },
  failed: { label: "Failed", pill: "error" },
  cancelled: { label: "Cancelled", pill: "skipped" },
};

export const ARTIFACT_META: Record<ArtifactState, StateMeta> = {
  generating: { label: "Generating", pill: "running" },
  ready: { label: "Ready", pill: "success" },
  partial: { label: "Partial", pill: "pending" },
  stale: { label: "Stale", pill: "paused" },
  rejected: { label: "Rejected", pill: "error" },
  replaced: { label: "Replaced", pill: "skipped" },
};

export const CHECKPOINT_META: Record<CheckpointState, StateMeta> = {
  available: { label: "Available", pill: "pending" },
  replaying: { label: "Replaying", pill: "running" },
  forked: { label: "Forked", pill: "running" },
  "branch-abandoned": { label: "Branch abandoned", pill: "skipped" },
  "branch-accepted": { label: "Branch accepted", pill: "success" },
};
