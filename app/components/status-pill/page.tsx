import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { StatusPill, type ToolStatus } from "@/components/agent/status-pill";

const STATUSES: ToolStatus[] = [
  "pending",
  "running",
  "success",
  "error",
  "paused",
  "skipped",
];

export default function StatusPillPage() {
  return (
    <PlaygroundShell
      title="Status pill"
      description="The atomic indicator used across tool calls, steps, and runs. Compact, uppercase, single source of truth for execution status."
      breadcrumb={[{ label: "Status pill" }]}
    >
      <Section title="Statuses">
        <StateGrid
          cols={3}
          items={STATUSES.map((s) => ({
            label: s,
            node: <StatusPill status={s} />,
          }))}
        />
      </Section>

      <Section title="With custom label" hint="When the default label needs context">
        <div className="flex flex-wrap gap-2">
          <StatusPill status="running" label="Searching repo" />
          <StatusPill status="success" label="3 results" />
          <StatusPill status="error" label="Permission denied" />
          <StatusPill status="paused" label="Awaiting review" />
        </div>
      </Section>

      <Section title="Inline in copy">
        <p className="max-w-[64ch] text-[13px] leading-5 text-secondary">
          The deploy step is <StatusPill status="running" /> while the lint
          step <StatusPill status="success" /> already finished. The auth check
          is <StatusPill status="error" /> and needs investigation.
        </p>
      </Section>
    </PlaygroundShell>
  );
}
