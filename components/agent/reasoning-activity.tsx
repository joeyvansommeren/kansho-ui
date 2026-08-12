"use client";

import * as React from "react";
import { Globe2, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusGlyph } from "@/components/agent/status-glyph";
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/ui/disclosure";

export interface ReasoningSource {
  title: string;
  url: string;
  status?: "complete" | "active";
}

export interface ReasoningActivityProps {
  thoughtFor?: string;
  action: string;
  query?: string;
  sources?: ReasoningSource[];
  expanded?: boolean;
  running?: boolean;
  onStop?: () => void;
  className?: string;
}

export function ReasoningActivity({
  thoughtFor = "Thought for 2s",
  action,
  query,
  sources = [],
  expanded = true,
  running = true,
  onStop,
  className,
}: ReasoningActivityProps) {
  return (
    <Disclosure
      defaultOpen={expanded}
      className={cn("max-w-[860px] text-[13px]", className)}
    >
      <DisclosureTrigger
        className="group inline-flex items-center gap-1.5 rounded-md px-1 py-1 text-[13px] font-medium text-secondary outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-accent/50"
        chevronClassName="transition-transform duration-200 ease-in-out-strong"
      >
        <span>{thoughtFor}</span>
      </DisclosureTrigger>

      <DisclosureContent className="mt-7">
        <div className="flex items-center gap-3">
          <StatusGlyph
            status={running ? "running" : "success"}
            size="md"
            label={running ? "Reasoning" : "Reasoning complete"}
          />
          <Search className="h-4 w-4 shrink-0 text-tertiary" strokeWidth={1.8} />
          <div className="min-w-0 flex-1 text-[13px] leading-6 text-secondary">
            <span>{action}</span>
            {query && (
              <>
                <span> </span>
                <span className="font-medium text-primary">
                  {`"${query}"`}
                </span>
              </>
            )}
          </div>
          {running && (
            <button
              type="button"
              onClick={onStop}
              className="rounded-md border border-border-soft bg-surface-hover px-2 py-1 text-[13px] font-medium text-primary transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              Stop
            </button>
          )}
        </div>

        {sources.length > 0 && (
          <div className="ml-[18px] mt-3 border-l border-border-soft pl-7">
            <div className="space-y-2">
              {sources.map((source, index) => (
                <div
                  key={`${source.title}-${source.url}`}
                  // Same row-entrance dialect as ThinkingProcess (320ms /
                  // 70ms stagger, capped ~6 rows) — one reasoning voice.
                  className="flex min-w-0 items-center gap-2 text-[13px] leading-5 opacity-0 motion-safe:animate-[reasoning-row-in_320ms_cubic-bezier(0.22,1,0.36,1)_forwards]"
                  style={{ animationDelay: `${Math.min(index, 5) * 70}ms` }}
                >
                  <StatusGlyph
                    status={source.status === "active" ? "running" : "success"}
                    size="md"
                    label={`${source.title} ${source.status === "active" ? "loading" : "read"}`}
                  />
                  <Globe2 className="h-4 w-4 shrink-0 text-tertiary" strokeWidth={1.8} />
                  <span className="min-w-0 truncate font-medium text-primary">
                    {source.title}
                  </span>
                  <span className="text-tertiary">·</span>
                  <span className="min-w-0 truncate text-tertiary">
                    {source.url}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </DisclosureContent>
    </Disclosure>
  );
}
