/**
 * Permission-tone vocabulary lives in `ui/` so primitives (e.g. `ScopeChip`)
 * can reference it without reaching into cluster code. Cluster files re-export
 * from here so existing import paths keep working.
 */
export type PermissionTone = "allowed" | "scoped" | "denied";

export const PERMISSION_TONE_CLASS: Record<PermissionTone, string> = {
  allowed: "text-success-strong",
  scoped: "text-warning-fg",
  denied: "text-danger-strong",
};
