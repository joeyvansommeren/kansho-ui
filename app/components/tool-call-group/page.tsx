"use client";

import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import { ToolCallGroup } from "@/components/agent/tool-call-group";
import type { ToolCallCardProps } from "@/components/agent/tool-call-card";

const SUCCEEDED: ToolCallCardProps[] = [
  {
    toolName: "Explored",
    summary: "2 read · 1 grep",
    status: "success",
    durationMs: 1840,
    input: { files: ["lib/audit.ts", "lib/risk.ts"], grep: "flushBatch" },
    output: "Found the batched writer in lib/audit.ts:42.",
  },
  {
    toolName: "Read",
    summary: "lib/utils.ts",
    status: "success",
    durationMs: 120,
    input: { path: "lib/utils.ts" },
    output: "export function cn(...inputs) { … }",
  },
  {
    toolName: "Bash",
    summary: "bun run lint",
    status: "success",
    durationMs: 3200,
    output: "No lint errors.",
  },
  {
    toolName: "Bash",
    summary: "bun run test",
    status: "success",
    durationMs: 7280,
    output: "42 passed.",
  },
];

const RUNNING: ToolCallCardProps[] = [
  {
    toolName: "Read",
    summary: "lib/audit.ts",
    status: "success",
    durationMs: 140,
  },
  {
    toolName: "Bash",
    summary: "bun run test — in progress",
    status: "running",
    tokens: 1240,
  },
];

const FAILED: ToolCallCardProps[] = [
  {
    toolName: "Read",
    summary: "lib/audit.ts",
    status: "success",
    durationMs: 140,
  },
  {
    toolName: "Bash",
    summary: "bun run test — failed",
    status: "error",
    durationMs: 4200,
    output: "1 test failed: audit writer flush",
  },
  {
    toolName: "Grep",
    summary: "flushBatch",
    status: "success",
    durationMs: 90,
  },
];

export default function ToolCallGroupPage() {
  return (
    <PlaygroundShell
      title="Tool call group"
      description="Collapses a burst of tool calls into a single rollup line — 'Ran N tools · Ns' led by the shared status glyph — expanding into the tool-call row variants. The rollup never reads calmer than its worst child."
      breadcrumb={[{ label: "Tool call group" }]}
    >
      <Section
        title="Collapsed rollup"
        hint="Click the line to expand into the individual tool rows"
      >
        <div className="max-w-[560px]">
          <ToolCallGroup tools={SUCCEEDED} />
        </div>
      </Section>

      <Section title="Expanded by default">
        <div className="max-w-[560px]">
          <ToolCallGroup tools={SUCCEEDED} defaultOpen />
        </div>
      </Section>

      <Section
        title="Running — any child still running"
        hint="The rollup glyph shows the running state until every tool settles"
      >
        <div className="max-w-[560px]">
          <ToolCallGroup tools={RUNNING} defaultOpen />
        </div>
      </Section>

      <Section
        title="Failed — one child errored"
        hint="A single failure escalates the whole rollup to error"
      >
        <div className="max-w-[560px]">
          <ToolCallGroup tools={FAILED} defaultOpen />
        </div>
      </Section>

      <Section
        title="Error & recovery"
        hint="Static preview: onRetry shows the recovery action without changing tool data"
      >
        <div className="max-w-[560px]">
          <ToolCallGroup tools={FAILED} defaultOpen onRetry={() => {}} />
        </div>
      </Section>

      <Section
        title="With onToolClick"
        hint="Row clicks bubble to a parent — e.g. to focus the tool in a side panel"
      >
        <div className="max-w-[560px]">
          <ToolCallGroup
            tools={SUCCEEDED}
            defaultOpen
            onToolClick={(tool) => window.alert(`Focus: ${tool.toolName}`)}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
