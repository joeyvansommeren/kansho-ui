"use client";

import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { LongRunningTaskCard } from "@/components/agent/long-running-task-card";

export default function LongRunningTaskPage() {
  return (
    <PlaygroundShell
      title="Long-running task card"
      description="Used when an agent task takes long enough that the user might step away. Reports elapsed and ETA, offers detach-and-notify, surfaces the last meaningful update."
      breadcrumb={[{ label: "Long-running task" }]}
    >
      <Section title="Determinate — running with ETA" hint="Pause, Cancel, Detach, and Notify are static-preview callbacks">
        <LongRunningTaskCard
          title="Indexing knowledge base for connections pass"
          description="Reading 412 markdown files and building a similarity graph."
          status="running"
          elapsed="2m 14s"
          eta="≈ 1m 30s"
          progress={0.62}
          lastUpdate="Processing topics/agent-execution-product-brief.md (item 254 of 412)."
          lastUpdateAt="just now"
          onPause={() => {}}
          onCancel={() => {}}
          onDetach={() => {}}
          onNotify={() => {}}
        />
      </Section>

      <Section title="Indeterminate — unknown duration" hint="Cancel, Detach, and Notify are static-preview callbacks">
        <LongRunningTaskCard
          title="Re-training preference embeddings"
          description="No fixed step count; depends on convergence."
          status="running"
          elapsed="4m 02s"
          lastUpdate="Loss 0.412 (was 0.480 at step 14)."
          lastUpdateAt="6s ago"
          onCancel={() => {}}
          onDetach={() => {}}
          onNotify={() => {}}
          notifyEnabled
        />
      </Section>

      <Section
        title="Error & recovery"
        hint="Static preview callbacks show placement; without handlers the footer stays empty"
      >
        <div className="flex flex-col gap-3">
          <LongRunningTaskCard
            title="Refresh search index"
            status="error"
            elapsed="12s"
            progress={0.18}
            lastUpdate="Indexer crashed: out of memory at item 4,210."
            lastUpdateAt="moments ago"
            onRetry={() => {}}
            onDismiss={() => {}}
          />
          <LongRunningTaskCard
            title="Refresh search index"
            status="error"
            elapsed="12s"
            progress={0.18}
            lastUpdate="Indexer crashed: out of memory at item 4,210."
            lastUpdateAt="moments ago"
          />
        </div>
      </Section>

      <Section title="State matrix" hint="The running-row Notify action is a static-preview callback">
        <StateGrid
          cols={2}
          items={[
            {
              label: "Paused — awaiting approval",
              node: (
                <LongRunningTaskCard
                  title="Apply 142 file rename"
                  status="paused"
                  elapsed="38s"
                  eta="≈ 4s"
                  progress={0.92}
                  lastUpdate="Awaiting human approval for filesystem:write."
                  lastUpdateAt="now"
                  className="w-full"
                />
              ),
            },
            {
              label: "Complete",
              node: (
                <LongRunningTaskCard
                  title="Generate weekly report"
                  status="success"
                  elapsed="3m 41s"
                  progress={1}
                  lastUpdate="Saved to /reports/2026-05-19-weekly.md."
                  lastUpdateAt="2 min ago"
                  className="w-full"
                />
              ),
            },
            {
              label: "Failed",
              node: (
                <LongRunningTaskCard
                  title="Refresh search index"
                  status="error"
                  elapsed="12s"
                  progress={0.18}
                  lastUpdate="Indexer crashed: out of memory at item 4,210."
                  lastUpdateAt="moments ago"
                  className="w-full"
                />
              ),
            },
            {
              label: "Detached — background",
              node: (
                <LongRunningTaskCard
                  title="Rebuild design tokens"
                  description="Running in background; you'll be pinged when it finishes."
                  status="running"
                  elapsed="6m 22s"
                  eta="≈ 8m"
                  progress={0.42}
                  notifyEnabled
                  onNotify={() => {}}
                  className="w-full"
                />
              ),
            },
          ]}
        />
      </Section>
    </PlaygroundShell>
  );
}
