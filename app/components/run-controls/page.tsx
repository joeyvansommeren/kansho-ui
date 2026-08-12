"use client";

import * as React from "react";
import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { RunControlBar, type RunState } from "@/components/agent/run-control-bar";

export default function RunControlsPage() {
  const [state, setState] = React.useState<RunState>("running");

  return (
    <PlaygroundShell
      title="Run control bar"
      description="Compact pill that exposes supplied transitions valid for the current run state. Actions without callbacks are omitted; Start and Resume share one Play control."
      breadcrumb={[{ label: "Run controls" }]}
    >
      <Section title="Interactive" hint={`state = ${state}`}>
        <div className="flex flex-col gap-3">
          <RunControlBar
            state={state}
            onStart={() => setState("running")}
            onPause={() => setState("paused")}
            onResume={() => setState("running")}
            onCancel={() => setState("idle")}
            onRetry={() => setState("running")}
            onReset={() => setState("idle")}
          />
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {(["idle", "running", "paused", "needs_input", "failed", "complete"] as RunState[]).map(
              (s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setState(s)}
                  className="rounded-full border border-border-soft bg-surface px-2 py-0.5 text-tertiary transition-colors hover:border-border-default hover:text-secondary"
                >
                  → {s}
                </button>
              ),
            )}
          </div>
        </div>
      </Section>

      <Section title="All states" hint="Status-only specimens: no transition callbacks are supplied">
        <StateGrid
          cols={2}
          items={(
            ["idle", "running", "paused", "needs_input", "failed", "complete"] as RunState[]
          ).map((s) => ({
            label: s,
            node: <RunControlBar state={s} />,
          }))}
        />
      </Section>
    </PlaygroundShell>
  );
}
