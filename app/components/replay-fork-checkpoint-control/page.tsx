"use client";

import * as React from "react";
import { ReplayForkCheckpointControl } from "@/components/tasks/replay-fork-checkpoint-control";
import type { CheckpointState } from "@/components/tasks/task-types";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

const STATES: { state: CheckpointState; summary: string }[] = [
  { state: "available", summary: "State captured after the source-search tool call." },
  { state: "replaying", summary: "Re-running from this checkpoint with the same inputs." },
  { state: "forked", summary: "Branched run started — exploring a higher temperature." },
  { state: "branch-accepted", summary: "Branch outcome adopted as the new main path." },
  { state: "branch-abandoned", summary: "Branch discarded; original path retained." },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Replay / fork checkpoint control"
      description="A time-travel control for a single checkpoint: retry from here, branch from here, or compare a branch outcome. The action set narrows as the checkpoint moves through its lifecycle."
      breadcrumb={[{ label: "Replay / fork checkpoint control" }]}
    >
      <Section title="Checkpoint states" hint="Static preview: Replay, Fork, and Compare require host callbacks">
        <div className="grid gap-3 sm:grid-cols-2">
          {STATES.map(({ state, summary }) => (
            <ReplayForkCheckpointControl
              key={state}
              label="ckpt-7 · after tool call"
              capturedAt="6m ago"
              summary={summary}
              state={state}
              onReplay={() => undefined}
              onFork={() => undefined}
              onCompare={() => undefined}
            />
          ))}
        </div>
      </Section>
    </PlaygroundShell>
  );
}
