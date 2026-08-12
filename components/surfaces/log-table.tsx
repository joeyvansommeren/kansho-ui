import * as React from "react";
import { Tag, type TagProps } from "@/components/ui/tag";
import { cn } from "@/lib/utils";

export type LogLevel = "info" | "debug" | "warn" | "error" | "trace";

export interface LogEntry {
  id: string;
  ts: string;
  level: LogLevel;
  source?: string;
  message: string;
  meta?: string;
}

export interface LogTableProps {
  entries: LogEntry[];
  density?: "comfortable" | "compact";
  caption?: string;
  className?: string;
}

const LEVEL_TONE: Record<LogLevel, string> = {
  info: "text-secondary",
  debug: "text-tertiary",
  warn: "text-warning-fg",
  error: "text-danger-strong",
  trace: "text-tertiary",
};

const LEVEL_TAG_TONE: Record<LogLevel, TagProps["tone"]> = {
  info: "neutral",
  debug: "neutral",
  warn: "warning",
  error: "danger",
  trace: "neutral",
};

export function LogTable({
  entries,
  density = "compact",
  caption,
  className,
}: LogTableProps) {
  const pad = density === "compact" ? "py-1" : "py-2";
  return (
    <div
      className={cn(
        // leading-4 pins every mono row to a 16px rhythm regardless of level.
        "overflow-hidden rounded-lg border border-border-soft bg-surface font-mono text-[11px] leading-4",
        className,
      )}
    >
      {caption && (
        <div
          aria-hidden="true"
          className="border-b border-border-soft bg-surface-hover px-3 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.06em] text-tertiary"
        >
          {caption}
        </div>
      )}
      <div className="max-h-[420px] overflow-y-auto">
        <table className="w-full border-collapse">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="sr-only">
            <tr>
              <th scope="col">Timestamp</th>
              <th scope="col">Level</th>
              <th scope="col">Source</th>
              <th scope="col">Message</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr
                key={entry.id}
                className="border-b border-border-soft transition-colors last:border-b-0 hover:bg-surface-hover"
              >
                <td className={cn("w-[112px] px-3 align-top text-tertiary tabular-nums", pad)}>
                  {entry.ts}
                </td>
                <td className={cn("w-[72px] px-1 align-top", pad)}>
                  {/* Level chips keep §12 geometry (pill, 11px/500) — only the
                      uppercase treatment is log-specific. */}
                  <Tag
                    tone={LEVEL_TAG_TONE[entry.level]}
                    className="uppercase tracking-[0.06em]"
                  >
                    {entry.level}
                  </Tag>
                </td>
                <td className={cn("w-[140px] px-2 align-top text-tertiary", pad)}>
                  {entry.source}
                </td>
                <td className={cn("px-2 align-top", pad)}>
                  <span className={LEVEL_TONE[entry.level]}>{entry.message}</span>
                  {entry.meta && (
                    <span className="ml-1.5 text-tertiary">{entry.meta}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
