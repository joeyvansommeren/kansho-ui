import {
  ActivityFeed,
  type ActivityFeedGroupProps,
} from "@/components/monitor/activity-feed";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

// Fixed at render so the live relative labels tick from a stable origin.
const NOW = Date.now();

const GROUPS: ActivityFeedGroupProps[] = [
  {
    label: "Today",
    events: [
      {
        id: "e-01",
        status: "running",
        agent: "Source search",
        action: "is querying indexes for",
        target: "INC-218",
        // Live, auto-ticking via the Time primitive; `time` is the fallback.
        time: "2s ago",
        timestamp: NOW - 2_000,
      },
      {
        id: "e-02",
        status: "success",
        agent: "Plan & dispatch",
        action: "delegated mission",
        target: "M-2015",
        time: "8s ago",
        timestamp: NOW - 8_000,
      },
      {
        id: "e-03",
        status: "paused",
        agent: "Audit writer",
        action: "requested human approval for",
        target: "postmortem-218.md",
        time: "1m ago",
      },
      {
        id: "e-04",
        status: "error",
        agent: "Slack notifier",
        action: "was rate-limited calling",
        target: "chat.postMessage",
        time: "12m ago",
      },
      {
        id: "e-05",
        status: "success",
        agent: "Embedder",
        action: "refreshed embeddings for 1,240 docs",
        time: "5m ago",
      },
    ],
  },
  {
    label: "Yesterday",
    events: [
      {
        id: "e-06",
        status: "success",
        agent: "Vault rotator",
        action: "rotated",
        target: "sandbox/secrets",
        time: "18:24",
      },
      {
        id: "e-07",
        status: "skipped",
        agent: "Plan & dispatch",
        action: "skipped re-index — no changes since",
        target: "a7f3c1",
        time: "16:50",
      },
      {
        id: "e-08",
        status: "success",
        agent: "Audit writer",
        action: "published",
        target: "postmortem-211.md",
        time: "14:02",
      },
    ],
  },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Activity feed"
      description="A chronological log of what the fleet has been doing, grouped by period. Each row is a status-coloured dot, an actor, a verb, and the artifact it touched. Group headers stick while scrolling and carry an event count so volume reads at a glance."
      breadcrumb={[{ label: "Activity feed" }]}
    >
      <Section title="Grouped feed" hint="Sticky dated headers with per-group counts">
        <div className="max-w-[560px]">
          <div className="max-h-[420px] overflow-y-auto rounded-xl border border-border-soft bg-surface">
            <ActivityFeed groups={GROUPS} className="rounded-none border-0" />
          </div>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
