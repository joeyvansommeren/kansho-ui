import type { StatusType } from "@/components/agent/status-types";

/**
 * Memory & Context shared vocabulary.
 *
 * Following the Tasks family pattern: declare the rich state vocabulary once
 * here and map each state onto the shared `StatusType` so everything renders
 * through the shared `StatusPill`. Do not hand-roll parallel pills or colour
 * tables in individual components.
 */

/** Lifecycle of a memory fact across its life. */
export type MemoryState =
  | "candidate"
  | "approved"
  | "rejected"
  | "active"
  | "historical"
  | "conflicted"
  | "stale"
  | "expired"
  | "deleted";

/** What happened to a memory during retrieval / reconciliation. */
export type MemoryOp =
  | "retrieved"
  | "ignored"
  | "promoted"
  | "corrected"
  | "merged";

/** Where a memory lives and who may see it. */
export type MemoryScope =
  | "private"
  | "team-shared"
  | "organization-shared"
  | "user-scoped"
  | "session-scoped";

/** The five memory layers from the Mem0-derived model. */
export type MemoryLayer =
  | "conversation"
  | "session"
  | "user"
  | "organization"
  | "agent-private";

interface StateMeta {
  label: string;
  /** Which shared StatusPill tone this state renders as. */
  pill: StatusType;
}

export const MEMORY_STATE_META: Record<MemoryState, StateMeta> = {
  candidate: { label: "Candidate", pill: "pending" },
  approved: { label: "Approved", pill: "success" },
  rejected: { label: "Rejected", pill: "error" },
  active: { label: "Active", pill: "success" },
  historical: { label: "Historical", pill: "skipped" },
  conflicted: { label: "Conflicted", pill: "error" },
  stale: { label: "Stale", pill: "paused" },
  expired: { label: "Expired", pill: "skipped" },
  deleted: { label: "Deleted", pill: "error" },
};

export const MEMORY_OP_META: Record<MemoryOp, StateMeta> = {
  retrieved: { label: "Retrieved", pill: "running" },
  ignored: { label: "Ignored", pill: "skipped" },
  promoted: { label: "Promoted", pill: "success" },
  corrected: { label: "Corrected", pill: "paused" },
  merged: { label: "Merged", pill: "success" },
};

/** Scope is a separate dimension — rendered as a Tag tone, not a StatusPill. */
export const MEMORY_SCOPE_META: Record<
  MemoryScope,
  { label: string; tone: "neutral" | "accent" | "success" | "warning" | "danger" }
> = {
  private: { label: "Private", tone: "danger" },
  "team-shared": { label: "Team", tone: "accent" },
  "organization-shared": { label: "Org", tone: "success" },
  "user-scoped": { label: "User", tone: "warning" },
  "session-scoped": { label: "Session", tone: "neutral" },
};

export const MEMORY_LAYER_META: Record<
  MemoryLayer,
  { label: string; blurb: string }
> = {
  conversation: { label: "Conversation", blurb: "This thread only — cleared when it ends." },
  session: { label: "Session", blurb: "The current working session across threads." },
  user: { label: "User", blurb: "Durable facts about this user." },
  organization: { label: "Organization", blurb: "Shared across the whole workspace." },
  "agent-private": { label: "Agent-private", blurb: "Scratch the agent keeps to itself." },
};

/** Map a 0..1 confidence to a Tag tone. */
export function confidenceTone(
  c: number,
): "success" | "neutral" | "warning" {
  if (c >= 0.8) return "success";
  if (c >= 0.5) return "neutral";
  return "warning";
}

export function formatConfidence(c: number): string {
  return `${Math.round(c * 100)}%`;
}
