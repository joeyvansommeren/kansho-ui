"use client";

import * as React from "react";
import {
  MissionBoardCard,
  type MissionBoardCardData,
} from "@/components/control-plane/mission-board-card";
import { MissionBoardColumn } from "@/components/control-plane/mission-board-column";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import { ScrollFade } from "@/components/ui/scroll-fade";

const INITIAL_RUNNING: MissionBoardCardData[] = [
  {
    id: "M-2014",
    title: "Compact audit log payloads above 4KB",
    status: "running",
    priority: "high",
    branch: "audit/m-2014",
    tags: [{ label: "ops", tone: "accent" }],
    agent: { name: "Plan & dispatch", model: "claude-opus-4-7" },
    assignees: [
      { initials: "AE", tone: "avatar" },
      { initials: "SK", tone: "accent" },
    ],
    tokens: 12400,
    cost: 0.34,
    progress: { done: 4, total: 7 },
  },
  {
    id: "M-2015",
    title: "Refresh embeddings for docs index",
    status: "running",
    priority: "medium",
    branch: "embed/refresh",
    agent: { name: "Embedder", model: "voyage-3" },
    tokens: 38400,
    cost: 0.84,
    progress: { done: 12, total: 38 },
  },
];

const BLOCKED_CARDS: MissionBoardCardData[] = [
  {
    id: "M-2013",
    title: "Postmortem draft — INC-218 failed migration",
    status: "paused",
    priority: "urgent",
    agent: { name: "Audit writer", model: "claude-sonnet-4-6" },
    tags: [{ label: "incident", tone: "danger" }],
    comments: 7,
  },
];

const REVIEW_CARDS: MissionBoardCardData[] = [
  {
    id: "M-2012",
    title: "Rotate sandbox secrets and verify ledger entries",
    status: "success",
    priority: "medium",
    agent: { name: "Vault rotator", model: "claude-haiku-4-5" },
  },
  {
    id: "M-2011",
    title: "Patch Slack notifier to coalesce alerts within 30s",
    status: "success",
    priority: "low",
    agent: { name: "Slack agent", model: "claude-sonnet-4-6" },
  },
];

let nextMissionId = 300;

export default function Page() {
  const [runningCards, setRunningCards] =
    React.useState<MissionBoardCardData[]>(INITIAL_RUNNING);
  const [lastAction, setLastAction] = React.useState("none");

  const queueMission = () => {
    const id = `M-${++nextMissionId}`;
    setRunningCards((prev) => [
      ...prev,
      {
        id,
        title: "New queued mission",
        status: "pending",
        priority: "medium",
        agent: { name: "Plan & dispatch", model: "claude-sonnet-4-6" },
      },
    ]);
  };

  return (
    <PlaygroundShell
      title="Mission board column"
      description="A lane on the mission board. Carries a WIP limit, a one-line objective, and lane-level operator stats (token spend, cost, average duration) so the operator can see lane health without inspecting cards."
      breadcrumb={[{ label: "Mission board column" }]}
    >
      <Section title="Lanes at typical density" hint="Queue mission adds a card">
        <ScrollFade
          label="Mission board columns"
          className="h-[520px] rounded-2xl border border-border-soft bg-canvas"
          contentClassName="flex gap-3 p-3"
        >
          <MissionBoardColumn
            title="In progress"
            tone="accent"
            count={runningCards.length}
            wipLimit={3}
            description="Active missions with at least one agent dispatched."
            meta={[
              { label: "50.8k tokens", tone: "accent" },
              { label: "$1.18 spent" },
              { label: "avg 12m", tone: "neutral" },
            ]}
            onAddCard={queueMission}
            onMore={() => setLastAction("In progress lane actions opened")}
          >
            {runningCards.map((c) => (
              <MissionBoardCard key={c.id} mission={c} />
            ))}
          </MissionBoardColumn>

          <MissionBoardColumn
            title="Blocked"
            tone="warning"
            count={BLOCKED_CARDS.length}
            wipLimit={4}
            description="Awaiting human input or a third-party signal."
            meta={[{ label: "waiting 14h", tone: "warning" }]}
            onMore={() => setLastAction("Blocked lane actions opened")}
          >
            {BLOCKED_CARDS.map((c) => (
              <MissionBoardCard key={c.id} mission={c} />
            ))}
          </MissionBoardColumn>

          <MissionBoardColumn
            title="Review"
            tone="neutral"
            count={REVIEW_CARDS.length}
            description="Ready for operator verification."
            onMore={() => setLastAction("Review lane actions opened")}
          >
            {REVIEW_CARDS.map((c) => (
              <MissionBoardCard key={c.id} mission={c} />
            ))}
          </MissionBoardColumn>

          <MissionBoardColumn
            title="At cap"
            tone="accent"
            count={4}
            wipLimit={4}
            description="WIP cap reached — header dot flips to warning."
            meta={[{ label: "WIP cap reached", tone: "warning" }]}
            onMore={() => setLastAction("At cap lane actions opened")}
          >
            <p className="px-2 py-3 text-[11px] text-tertiary">
              4 cards omitted from demo for brevity.
            </p>
          </MissionBoardColumn>
        </ScrollFade>
        <p className="mt-2 text-[11px] text-tertiary">
          Demo action: <span className="font-mono text-secondary">{lastAction}</span>
        </p>
      </Section>
    </PlaygroundShell>
  );
}
