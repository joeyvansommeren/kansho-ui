import {
  MemoryTimeline,
  type MemoryTimelineEvent,
} from "@/components/memory/memory-timeline";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";

/** Real timestamps: older events read as absolute dates, recent ones tick. */
const daysAgo = (d: number) => new Date(Date.now() - d * 24 * 60 * 60_000);
const minsAgo = (m: number) => new Date(Date.now() - m * 60_000);

const EVENTS: MemoryTimelineEvent[] = [
  {
    id: "t-1",
    kind: "created",
    summary: "Stored 'prefers one-paragraph postmortems' from chat.",
    timestamp: daysAgo(15),
    actor: "message · user:avery",
  },
  {
    id: "t-2",
    kind: "reinforced",
    summary: "Same preference observed again in run R-1099.",
    timestamp: daysAgo(9),
    actor: "run R-1099",
  },
  {
    id: "t-3",
    kind: "corrected",
    summary: "Scope narrowed: applies to incidents, not weekly notes.",
    timestamp: daysAgo(6),
    actor: "user:avery",
  },
  {
    id: "t-4",
    kind: "deprecated",
    summary: "Superseded by a newer, more specific preference.",
    timestamp: daysAgo(2),
  },
  {
    id: "t-5",
    kind: "deleted",
    summary: "Removed at user request during memory cleanup.",
    timestamp: minsAgo(4),
    actor: "user:avery",
  },
];

export default function Page() {
  return (
    <PlaygroundShell
      title="Memory timeline"
      description="The life of a single fact — created, reinforced, corrected, deprecated, then deleted. Makes the history of a memory legible and auditable."
      breadcrumb={[{ label: "Memory timeline" }]}
    >
      <Section title="Full lifecycle">
        <div className="max-w-[460px] rounded-xl border border-border-soft bg-surface p-3.5">
          <MemoryTimeline events={EVENTS} />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
