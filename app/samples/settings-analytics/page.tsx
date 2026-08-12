"use client";

import * as React from "react";
import { Section } from "@/components/playground/playground-shell";
import { DemoShell } from "@/components/playground/demo-shell";
import { MetricCard } from "@/components/surfaces/metric-card";
import { TokenBudgetMeter } from "@/components/control-plane/token-budget-meter";
import { CostAttributionRow, type CostAttributionEntry } from "@/components/control-plane/cost-attribution-row";
import { SettingsSection, SettingsRow } from "@/components/surfaces/settings-row";
import { SkillsManagementPanel, type SkillDefinition } from "@/components/control-plane/skills-management-panel";
import { AuditLogRow } from "@/components/agent/audit-log-row";
import { Toggle } from "@/components/ui/toggle";

const COST_ENTRIES: CostAttributionEntry[] = [
  { id: "c1", kind: "agent", label: "claude-opus-4-7", detail: "3 runs · 14.2k tokens", tokens: 14200, cost: 0.41, share: 0.54 },
  { id: "c2", kind: "agent", label: "claude-sonnet-4-6", detail: "4 runs · 28.4k tokens", tokens: 28400, cost: 0.29, share: 0.38 },
  { id: "c3", kind: "agent", label: "claude-haiku-4-5", detail: "2 runs · 5.2k tokens", tokens: 5200, cost: 0.06, share: 0.08 },
];

const SKILLS: SkillDefinition[] = [
  { id: "sk-1", name: "web-search", description: "Brave Search API — returns top 5 results with snippets", group: "research", author: "platform", approxTokens: 800, risk: "low", enabled: true, default: true },
  { id: "sk-2", name: "code-review", description: "Reads diff and surfaces issues against project conventions", group: "code", author: "platform", approxTokens: 2400, risk: "low", enabled: true },
  { id: "sk-3", name: "file-writer", description: "Writes or overwrites files on the filesystem", group: "code", author: "platform", approxTokens: 400, risk: "medium", enabled: true },
  { id: "sk-4", name: "db-query", description: "Executes read-only SQL against the connected data warehouse", group: "data", author: "platform", approxTokens: 1200, risk: "medium", enabled: false },
  { id: "sk-5", name: "send-email", description: "Sends emails via the configured SMTP provider", group: "comms", author: "platform", approxTokens: 600, risk: "high", enabled: false },
];

import type { TokenBudgetSegment } from "@/components/control-plane/token-budget-meter";

const TOKEN_SEGMENTS: TokenBudgetSegment[] = [
  { id: "seg-1", label: "claude-opus-4-7", tokens: 396000, tone: "accent" },
  { id: "seg-2", label: "claude-sonnet-4-6", tokens: 528000, tone: "accent" },
  { id: "seg-3", label: "claude-haiku-4-5", tokens: 144000, tone: "success" },
];

export default function SettingsAnalyticsPage() {
  const [skills, setSkills] = React.useState<SkillDefinition[]>(SKILLS);
  const [auditStream, setAuditStream] = React.useState(true);
  const [costAlerts, setCostAlerts] = React.useState(true);
  const [requireApproval, setRequireApproval] = React.useState(false);

  function handleSkillToggle(id: string, next: boolean) {
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, enabled: next } : s)));
  }

  return (
    <DemoShell
      active="analytics"
      breadcrumb={[{ label: "Analytics" }]}
      title="Settings & Analytics"
    >
      {/* analytics row */}
      <Section title="Usage — last 30 days">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricCard label="Total runs" value="48" delta={14} deltaLabel="vs prev 30d" />
          {/* delta is a percentage — a raw token count here once rendered "-80000.0%" */}
          <MetricCard label="Total tokens" value="1.2M" delta={-6.3} deltaLabel="vs prev 30d" invertDelta />
          <MetricCard label="Total spend" value="$18.40" delta={-4.2} deltaLabel="$ vs prev 30d" invertDelta />
          <MetricCard label="Avg run cost" value="$0.38" hint="Median $0.21" />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <MetricCard
            label="Runs per day"
            value="2.4"
            unit="avg"
            series={[1, 2, 1, 3, 2, 4, 3, 2, 3, 4, 2, 3, 4, 5, 3, 2, 3, 4, 2, 3, 4, 3, 2, 3, 2, 4, 3, 2, 3, 4]}
            trendVariant="bar"
            tone="accent"
          />
          <MetricCard
            label="Tokens / run"
            value="24.8k"
            delta={-12}
            deltaLabel="vs prev period"
            series={[30, 28, 32, 25, 22, 24, 26, 28, 20, 18, 22, 24, 25, 26, 24, 22, 20, 19, 21, 24, 22, 20, 24, 26, 25, 22, 20, 22, 24, 25]}
            trendVariant="area"
            tone="accent"
          />
          <MetricCard
            label="Spend / day"
            value="$0.61"
            delta={-18}
            deltaLabel="vs prev period"
            series={[0.8, 0.6, 0.9, 0.5, 0.4, 0.6, 0.7, 0.8, 0.5, 0.4, 0.6, 0.7, 0.8, 0.9, 0.7, 0.6, 0.5, 0.4, 0.6, 0.7, 0.6, 0.5, 0.7, 0.8, 0.7, 0.6, 0.5, 0.6, 0.7, 0.8]}
            trendVariant="area"
            tone="success"
          />
        </div>
      </Section>

      {/* two-column: cost breakdown + token budget */}
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Section title="Cost attribution — this month">
          <div className="flex flex-col gap-1">
            {COST_ENTRIES.map((e) => (
              <CostAttributionRow key={e.id} entry={e} total={0.76} />
            ))}
          </div>
        </Section>

        <Section title="Monthly token budget">
          <TokenBudgetMeter
            used={1200000}
            max={5000000}
            cost={18.40}
            costMax={50}
            scope="workspace"
            segments={TOKEN_SEGMENTS}
            forecast="on track — will use ~35% of budget at current rate"
          />
        </Section>
      </div>

      {/* skills panel */}
      <Section title="Skills">
        <SkillsManagementPanel
          skills={skills}
          onToggle={handleSkillToggle}
        />
      </Section>

      {/* workspace settings */}
      <Section title="Workspace settings">
        <SettingsSection title="Notifications">
          <SettingsRow
            label="Audit stream"
            description="Send audit events to the configured webhook endpoint"
            control={
              <Toggle
                checked={auditStream}
                onCheckedChange={setAuditStream}
                aria-label="Enable audit stream"
              />
            }
          />
          <SettingsRow
            label="Cost alerts"
            description="Alert when a single run exceeds $1.00"
            control={
              <Toggle
                checked={costAlerts}
                onCheckedChange={setCostAlerts}
                aria-label="Enable cost alerts"
              />
            }
          />
        </SettingsSection>

        <SettingsSection title="Security">
          <SettingsRow
            label="Require human approval for high-risk skills"
            description="Skills marked high-risk will always prompt for approval before running"
            control={
              <Toggle
                checked={requireApproval}
                onCheckedChange={setRequireApproval}
                aria-label="Require human approval"
              />
            }
          />
        </SettingsSection>
      </Section>

      {/* audit log */}
      <Section title="Audit log">
        <div className="flex flex-col divide-y divide-border-soft overflow-hidden rounded-xl border border-border-soft bg-surface">
          <AuditLogRow timestamp="14:16:08" event="write" actor="code-agent" target="src/auth/session.ts" outcome="ok" />
          <AuditLogRow timestamp="14:15:44" event="tool" actor="orchestrator" target="write_file" outcome="ok" />
          <AuditLogRow timestamp="14:12:01" event="network" actor="code-agent" target="registry.npmjs.org — jose@5.2.1" outcome="ok" />
          <AuditLogRow timestamp="14:10:18" event="read" actor="code-agent" target="src/auth/session.ts" outcome="ok" />
          <AuditLogRow timestamp="14:08:44" event="approval" actor="avery@example.com" agent="code-agent" target=".env.local — write SESSION_SECRET" outcome="ok" />
          <AuditLogRow timestamp="14:02:01" event="run" actor="orchestrator" target="run_01hwf4m8kj2nqp7r" outcome="ok" />
        </div>
      </Section>
    </DemoShell>
  );
}
