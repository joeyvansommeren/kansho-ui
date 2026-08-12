import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { StepStatusRow } from "@/components/agent/step-status-row";
import { CostChip } from "@/components/agent/cost-chip";

export default function StepStatusRowPage() {
  return (
    <PlaygroundShell
      title="Step status row"
      description="A single row in a vertical execution timeline. Stacks to form a full plan; states cover the lifecycle from pending to complete."
      breadcrumb={[{ label: "Step status row" }]}
    >
      <Section title="Vertical timeline" hint="Connectors join consecutive rows">
        <div className="max-w-[520px] rounded-lg border border-border-soft bg-surface p-3">
          <StepStatusRow
            index={1}
            title="Read project brief"
            description="Pulled 12 sources from the knowledge base."
            status="success"
            durationMs={1240}
            connector="bottom"
          />
          <StepStatusRow
            index={2}
            title="Search competitor pages"
            description="Web search across 8 product docs."
            status="success"
            durationMs={8430}
            meta={<CostChip tokens={4120} cost={0.06} />}
            connector="both"
          />
          <StepStatusRow
            index={3}
            title="Draft comparison table"
            description="Streaming output to /drafts/competitive.md"
            status="running"
            durationMs={3200}
            connector="both"
            active
          />
          <StepStatusRow
            index={4}
            title="Validate sources"
            status="pending"
            connector="both"
          />
          <StepStatusRow
            index={5}
            title="Publish to knowledge base"
            status="pending"
            connector="top"
          />
        </div>
      </Section>

      <Section title="State matrix">
        <StateGrid
          cols={3}
          items={[
            {
              label: "pending",
              node: (
                <StepStatusRow
                  index={1}
                  title="Queued step"
                  description="Waiting on prior step"
                  status="pending"
                  className="w-full"
                />
              ),
            },
            {
              label: "running",
              node: (
                <StepStatusRow
                  title="Working on it"
                  description="Streaming partial output"
                  status="running"
                  durationMs={1830}
                  className="w-full"
                />
              ),
            },
            {
              label: "success",
              node: (
                <StepStatusRow
                  title="Step complete"
                  description="3 results returned"
                  status="success"
                  durationMs={742}
                  className="w-full"
                />
              ),
            },
            {
              label: "error",
              node: (
                <StepStatusRow
                  title="Step failed"
                  description="Permission denied on /etc"
                  status="error"
                  durationMs={210}
                  className="w-full"
                />
              ),
            },
            {
              label: "paused",
              node: (
                <StepStatusRow
                  title="Awaiting approval"
                  description="Needs human sign-off"
                  status="paused"
                  className="w-full"
                />
              ),
            },
            {
              label: "skipped",
              node: (
                <StepStatusRow
                  title="Skipped"
                  description="Branch not taken"
                  status="skipped"
                  className="w-full"
                />
              ),
            },
          ]}
        />
      </Section>

      <Section title="Failure inside a chain">
        <div className="max-w-[520px] rounded-lg border border-border-soft bg-surface p-3">
          <StepStatusRow
            index={1}
            title="Generate test plan"
            status="success"
            durationMs={1100}
            connector="bottom"
          />
          <StepStatusRow
            index={2}
            title="Run integration suite"
            description="3 of 47 tests failed"
            status="error"
            durationMs={42_310}
            connector="both"
            active
          />
          <StepStatusRow
            index={3}
            title="Publish results"
            description="Blocked by previous failure"
            status="skipped"
            connector="top"
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
