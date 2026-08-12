import {
  MissionBoardCard,
  type MissionBoardCardData,
} from "@/components/control-plane/mission-board-card";
import {
  PlaygroundShell,
  Section,
  StateGrid,
} from "@/components/playground/playground-shell";

const M_RUNNING: MissionBoardCardData = {
  id: "M-2014",
  title: "Compact audit log payloads above 4KB",
  objective:
    "Aggregate audit log payloads into hourly chunks and ship the diff to staging without dropping any event.",
  status: "running",
  priority: "high",
  branch: "audit/m-2014",
  tags: [
    { label: "ops", tone: "accent" },
    { label: "ledger" },
  ],
  agent: { name: "Plan & dispatch", model: "claude-opus-4-7" },
  assignees: [
    { initials: "AE", tone: "avatar", name: "Avery" },
    { initials: "SK", tone: "accent", name: "Sven" },
  ],
  tokens: 12400,
  cost: 0.34,
  progress: { done: 4, total: 7 },
  comments: 3,
  attachments: 1,
  updatedAt: "2m ago",
};

const M_BLOCKED: MissionBoardCardData = {
  id: "M-2013",
  title: "Postmortem draft — INC-218 failed migration",
  objective:
    "Wait on infra notes from oncall before merging the postmortem template into the incident folder.",
  status: "paused",
  priority: "urgent",
  tags: [{ label: "writing" }, { label: "incident", tone: "danger" }],
  agent: { name: "Audit writer", model: "claude-sonnet-4-6" },
  assignees: [{ initials: "SK", tone: "accent", name: "Sven" }],
  tokens: 4800,
  cost: 0.12,
  progress: { done: 2, total: 6 },
  comments: 7,
  attachments: 2,
  updatedAt: "yesterday",
};

const M_REVIEW: MissionBoardCardData = {
  id: "M-2012",
  title: "Rotate sandbox secrets and verify ledger entries",
  status: "success",
  priority: "medium",
  branch: "ops/rotate",
  tags: [{ label: "security", tone: "danger" }],
  agent: { name: "Vault rotator", model: "claude-haiku-4-5" },
  assignees: [
    { initials: "AE", tone: "avatar" },
    { initials: "AB", tone: "badge" },
    { initials: "SK", tone: "accent" },
    { initials: "MN", tone: "neutral" },
  ],
  tokens: 920,
  cost: 0.02,
  progress: { done: 6, total: 6 },
  updatedAt: "10m ago",
};

const M_BACKLOG: MissionBoardCardData = {
  id: "M-2017",
  title: "Wire braille loader into workflow compile state",
  objective: "Replace generic spinner with the project's braille loader.",
  status: "pending",
  priority: "low",
  tags: [{ label: "design" }],
  agent: { name: "Frontend agent", model: "claude-sonnet-4-6" },
  assignees: [{ initials: "AE", tone: "avatar" }],
};

// Five tags → the visible set caps at 3 and the rest roll into a +n chip.
const M_TAGGED: MissionBoardCardData = {
  ...M_RUNNING,
  id: "M-2018",
  title: "Backfill provenance for imported memory facts",
  tags: [
    { label: "ops", tone: "accent" },
    { label: "memory" },
    { label: "ledger" },
    { label: "backfill", tone: "warning" },
    { label: "p2" },
  ],
};

export default function Page() {
  return (
    <PlaygroundShell
      title="Mission board card"
      description="The mission-board card extends the kanban card with mission-specific operator data: agent attribution, branch, token/cost spend, and an inline subtask progress bar."
      breadcrumb={[{ label: "Mission board card" }]}
    >
      <Section title="States" hint="Compact density (default) — the load-bearing set for dense board columns">
        <StateGrid
          cols={2}
          items={[
            { label: "Running", node: <MissionBoardCard mission={M_RUNNING} /> },
            { label: "Paused / blocked", node: <MissionBoardCard mission={M_BLOCKED} /> },
            { label: "Ready for review", node: <MissionBoardCard mission={M_REVIEW} /> },
            { label: "Backlog", node: <MissionBoardCard mission={M_BACKLOG} /> },
          ]}
        />
      </Section>

      <Section
        title="Density"
        hint="Compact (default) vs expanded — expanded restores objective, agent, branch, spend, and the updated-at line"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-tertiary">Compact</span>
            <MissionBoardCard mission={M_RUNNING} density="compact" />
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-tertiary">Expanded</span>
            <MissionBoardCard mission={M_RUNNING} density="expanded" />
          </div>
        </div>
      </Section>

      <Section title="Tag overflow" hint="Visible tags cap at 3 with a +n chip in both densities">
        <div className="grid gap-3 sm:grid-cols-2">
          <MissionBoardCard mission={M_TAGGED} density="compact" />
          <MissionBoardCard mission={M_TAGGED} density="expanded" />
        </div>
      </Section>

      <Section title="Selected + dragging" hint="Composes the same affordances as the kanban card">
        <div className="grid gap-3 sm:grid-cols-2">
          <MissionBoardCard mission={M_RUNNING} selected />
          <MissionBoardCard mission={M_BLOCKED} dragging />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
