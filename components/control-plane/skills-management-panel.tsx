"use client";

import * as React from "react";
import { ChevronRight, Shield, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  SettingsRow,
  SettingsSection,
} from "@/components/surfaces/settings-row";
import { Toggle } from "@/components/ui/toggle";
import { Tag } from "@/components/ui/tag";
import { AgentDot } from "@/components/ui/agent-dot";

export interface SkillDefinition {
  id: string;
  name: string;
  /** Short one-line description. */
  description: string;
  /** Optional grouping — e.g. "writing", "code", "research". */
  group?: string;
  /** Author or origin of the skill. */
  author?: string;
  /** Approximate token cost when invoked. */
  approxTokens?: number;
  /** Risk tier — low risk skills run without prompting, high risk always ask. */
  risk?: "low" | "medium" | "high";
  /** Whether the skill is enabled for this workspace. */
  enabled: boolean;
  /** Whether the skill is the workspace default. */
  default?: boolean;
}

export interface SkillsManagementPanelProps {
  skills: SkillDefinition[];
  onToggle: (id: string, next: boolean) => void;
  onConfigure?: (id: string) => void;
  className?: string;
}

const RISK_TONE = {
  low: "success",
  medium: "warning",
  high: "danger",
} as const;

export function SkillsManagementPanel({
  skills,
  onToggle,
  onConfigure,
  className,
}: SkillsManagementPanelProps) {
  const grouped = React.useMemo(() => {
    const map = new Map<string, SkillDefinition[]>();
    for (const s of skills) {
      const key = s.group ?? "General";
      const arr = map.get(key) ?? [];
      arr.push(s);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [skills]);

  const enabled = skills.filter((s) => s.enabled).length;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <SettingsSection
        title="Skills"
        description="Capabilities exposed to your agents. High-risk skills always require human confirmation regardless of toggle state."
        trailing={
          <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-medium tabular-nums text-secondary">
            {enabled}/{skills.length} enabled
          </span>
        }
      >
        {grouped.map(([group, items]) => (
          <div key={group} className="flex flex-col">
            <div className="flex items-center gap-1.5 border-b border-border-soft bg-surface-hover px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.06em] text-tertiary">
              <Sparkles className="h-3 w-3" strokeWidth={1.8} />
              {group}
              <span className="ml-auto tabular-nums">{items.length}</span>
            </div>
            {items.map((s) => (
              <SettingsRow
                key={s.id}
                label={s.name}
                description={s.description}
                badge={
                  <div className="flex items-center gap-1">
                    {s.risk && (
                      <Tag tone={RISK_TONE[s.risk] as "success" | "warning" | "danger"}>
                        <Shield className="h-2.5 w-2.5" strokeWidth={2.4} />
                        {s.risk}
                      </Tag>
                    )}
                    {s.default && <Tag tone="accent">default</Tag>}
                  </div>
                }
                hint={
                  s.author || s.approxTokens
                    ? `${s.author ? `by ${s.author}` : ""}${
                        s.author && s.approxTokens ? " · " : ""
                      }${s.approxTokens ? `~${s.approxTokens.toLocaleString()} tokens` : ""}`
                    : undefined
                }
                control={
                  <div className="flex items-center gap-2">
                    <Toggle
                      aria-label={`Toggle ${s.name}`}
                      checked={s.enabled}
                      onCheckedChange={(next) => onToggle(s.id, next)}
                    />
                    {onConfigure && (
                      <button
                        type="button"
                        onClick={() => onConfigure(s.id)}
                        className="relative inline-grid h-7 w-7 place-items-center rounded-md text-tertiary outline-none transition-colors duration-150 before:absolute before:-inset-1.5 before:content-[''] hover:bg-surface-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
                        aria-label={`Configure ${s.name}`}
                      >
                        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </button>
                    )}
                  </div>
                }
              />
            ))}
          </div>
        ))}
      </SettingsSection>

      <SettingsSection
        title="Authors"
        description="Skill publishers your workspace pulls from."
      >
        {/* Single pass — reduce builds author → count directly (the old
            filter().map() re-scanned all skills once per author). Map keeps
            first-appearance order, same as before. */}
        {Array.from(
          skills.reduce((counts, s) => {
            if (s.author) counts.set(s.author, (counts.get(s.author) ?? 0) + 1);
            return counts;
          }, new Map<string, number>()).entries(),
        ).map(([author, count]) => (
          <SettingsRow
            key={author}
            label={author}
            description={`${count} ${count === 1 ? "skill" : "skills"}`}
            control={
              <AgentDot tone="neutral" size="sm" />
            }
          />
        ))}
      </SettingsSection>
    </div>
  );
}
