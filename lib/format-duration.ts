export function formatDurationShort(ms?: number) {
  if (ms === undefined) return "—";
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(ms < 10_000 ? 1 : 0)}s`;
  const minutes = Math.floor(ms / 60_000);
  const seconds = Math.round((ms % 60_000) / 1000);
  return `${minutes}m ${seconds}s`;
}

/**
 * The reasoning-header duration phrase, e.g. "Thought for 2.1s". The single
 * source of the "Thought for …" grammar shared by TraceBlock / ThinkingProcess.
 * Returns null when no duration is known so callers can omit the phrase.
 */
export function formatThoughtFor(ms?: number) {
  if (ms === undefined) return null;
  return `Thought for ${formatDurationShort(ms)}`;
}

