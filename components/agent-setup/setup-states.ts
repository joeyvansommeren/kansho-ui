import type { StatusType } from "@/components/agent/status-types";

/**
 * The three state vocabularies the Agent Setup & Teams family speaks.
 * Following the tasks family's `task-types` pattern, each vocabulary is
 * declared once here and mapped down to a shared `StatusPill` tone so the
 * whole kit speaks one colour language — one status vocabulary, many
 * presentations (pills, dots, rows all read from here).
 */

export type ConnectionState =
  | "connected"
  | "disconnected"
  | "degraded"
  | "auth-expired"
  | "permission-limited"
  | "unavailable";

export type LifecycleState =
  | "idle"
  | "queued"
  | "running"
  | "waiting-peer"
  | "waiting-user"
  | "failed"
  | "done";

export type HandoffState =
  | "pending"
  | "accepted"
  | "rejected"
  | "rerouted"
  | "expired";

interface StateMeta {
  label: string;
  /** Maps to the shared StatusPill tone vocabulary. */
  pill: StatusType;
}

export const CONNECTION_META: Record<ConnectionState, StateMeta> = {
  connected: { label: "Connected", pill: "success" },
  disconnected: { label: "Disconnected", pill: "skipped" },
  degraded: { label: "Degraded", pill: "paused" },
  "auth-expired": { label: "Auth expired", pill: "error" },
  "permission-limited": { label: "Permission limited", pill: "paused" },
  // Neutral like `disconnected` — both are "not reachable" availability states,
  // not hard errors; red stays reserved for genuine failures (auth-expired).
  unavailable: { label: "Unavailable", pill: "skipped" },
};

export const LIFECYCLE_META: Record<LifecycleState, StateMeta> = {
  idle: { label: "Idle", pill: "pending" },
  queued: { label: "Queued", pill: "pending" },
  running: { label: "Running", pill: "running" },
  "waiting-peer": { label: "Waiting on peer", pill: "paused" },
  "waiting-user": { label: "Waiting on user", pill: "paused" },
  failed: { label: "Failed", pill: "error" },
  done: { label: "Done", pill: "success" },
};

export const HANDOFF_META: Record<HandoffState, StateMeta> = {
  pending: { label: "Pending", pill: "pending" },
  accepted: { label: "Accepted", pill: "success" },
  rejected: { label: "Rejected", pill: "error" },
  rerouted: { label: "Rerouted", pill: "running" },
  expired: { label: "Expired", pill: "skipped" },
};

export { PERMISSION_TONE_CLASS, type PermissionTone } from "@/components/ui/tone";
