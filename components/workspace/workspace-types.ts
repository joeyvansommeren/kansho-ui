import type { LucideIcon } from "lucide-react";

/**
 * Lifecycle status for a session in the overview / launcher (Shell 4).
 * `recent` is the resting state; the others reuse the agent status tones.
 */
export type SessionLifecycle = "recent" | "running" | "failed" | "archived";

/**
 * Status of a single run within a session. A finished, successful run is
 * `done` (the resting state); `running` and `failed` reuse the agent status
 * tones. Mirrors the quiet-by-default language of the session row.
 */
export type RunStatus = "running" | "done" | "failed";

/**
 * A single run (one agent attempt/turn) nested beneath a session in the
 * workspace rail. A session may hold an ordered set of these; the rail renders
 * them as child rows under a disclosure when a session has two or more.
 */
export interface SessionRun {
  /** Unique within the rail — used as the React key and matched by `selectedRunId`. */
  id: string;
  /**
   * The session this run belongs to. Usually the parent `AgentSession.id`, but
   * carried explicitly so a consumer can route a run that maps to a forked or
   * resumed session. Optional and backward-compatible.
   */
  sessionId?: string;
  /**
   * Run status — drives the trailing dot (live pulse while running, red on
   * failure; a finished run shows nothing). Defaults to `done`.
   */
  status?: RunStatus;
  /**
   * When the row last changed. Machine-parseable values (ISO/epoch/Date) tick
   * live via `<Time>`; freeform display strings (e.g. "2m ago") render untouched.
   */
  time?: string | number | Date;
  /**
   * Optional explicit label. Defaults to `Run {n}` from the run's position, so
   * pass runs in chronological (oldest-first) order for natural numbering.
   */
  label?: string;
}

/** Shared shape for an agent session as shown in the workspace left rail. */
export interface AgentSession {
  id: string;
  title: string;
  /** Workspace or project the session belongs to. */
  workspace: string;
  /**
   * When the row last changed. Machine-parseable values (ISO/epoch/Date) tick
   * live via `<Time>`; freeform display strings (e.g. "2m ago") render untouched.
   */
  time?: string | number | Date;
  /** Optional leading icon. Defaults to a chat glyph in the row. */
  icon?: LucideIcon;
  /** Session is actively running a turn. */
  running?: boolean;
  /** Count of unread updates. 0 / undefined renders nothing. */
  unread?: number;
  /**
   * Lifecycle status for the launcher view (Shell 4). Optional and
   * backward-compatible — the workspace rail (Shell 1) ignores it.
   * Defaults to `recent` when unset.
   */
  status?: SessionLifecycle;
  /**
   * Whether the session is pinned. Orthogonal to lifecycle — a pinned
   * session can also be running, failed, etc. Launcher view only (Shell 4).
   */
  pinned?: boolean;
  /**
   * Optional ordered set of runs within this session. When a session carries
   * two or more, the workspace rail (Shell 1) shows a disclosure chevron that
   * expands child run rows inline. Omitted or single-run arrays keep the flat
   * row — fully backward-compatible with existing flat and grouped usage.
   */
  runs?: SessionRun[];
}
